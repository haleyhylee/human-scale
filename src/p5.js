
/* ---------- update pipeline ---------- */
let builtRow = '';
/* fewer columns while a button's longest word still does not fit its box (names wrap onto two lines, but a word is never cut) */
function fitSegCols(vs) { if (!vs || !vs.clientWidth) return; const cols = () => getComputedStyle(vs).gridTemplateColumns.split(' ').length; let c = cols(); for (let k = 0; k < 4 && c > 1 && [...vs.children].some((b) => b.scrollWidth > b.clientWidth + 1); k++) { c -= 1; vs.style.gridTemplateColumns = `repeat(${c}, minmax(0, 1fr))`; } const n = vs.children.length; c = Math.min(c, Math.ceil(n / Math.ceil(n / c))); // rows as even as they go (four as 2 + 2, not 3 + 1)
  const bs = [...vs.children]; bs.forEach((b) => (b.style.gridColumn = '')); vs.style.gridTemplateColumns = `repeat(${c}, minmax(0, 1fr))`; } // a short last row left as it falls, from the left
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { const vs = document.getElementById('variantSeg2'); if (vs && vs.children.length) { refitSeg2(); } }).observe(document.getElementById('variantSeg2'));
function refitSeg2() { const vs = $('variantSeg2'), n = vs.children.length; [...vs.children].forEach((b) => (b.style.gridColumn = '')); vs.style.gridTemplateColumns = `repeat(${n > 4 ? (n === 9 ? 3 : Math.min(4, Math.ceil(n / 2))) : Math.max(n, 1)}, minmax(0, 1fr))`; fitSegCols(vs); }
/* the glass of the product, as set: how solid (0: as modelled, 100: opaque) and how frosted; a glass part is a see-through, glossy standard material (transmission, or a low opacity); liquids and tanks are marked off */
function glassTune() {
  if (S.source === 'box' && detSpec().some((x) => x.k === 'glOp' && (!x.show || x.show()))) { S._hasGlass = false; return; } // its own glass rows (a drinking glass) set it already
  const o = (S.gOp ?? 30) / 100, f = (S.gFr ?? 30) / 100; let has = false;
  holder.traverse((m) => {
    if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
    const a = m.material; if (m.isInstancedMesh || !(a.isMeshStandardMaterial || a.isMeshPhysicalMaterial) || a.map || (a.userData && a.userData.noGlass) || (a.roughness ?? 0) >= 0.35 || a.metalness > 0.3) return; // not glass: a liquid or a water tank (marked), a soft shadow, a net, a cloth, steam, a metal mesh
    const tr = a.transmission || 0; if (!(tr > 0.05 || (a.transparent && a.opacity < 0.85 && a.opacity > 0.03))) return;
    has = true; if (!o && !f) return;
    const b = a.clone(), op0 = tr > 0.05 ? a.opacity : a.opacity, r0 = a.roughness ?? 0.05;
    if (tr > 0.05) { b.transmission = tr * (1 - o); b.opacity = op0 + (1 - op0) * o; }
    else b.opacity = op0 + (1 - op0) * Math.max(o, f * 0.45);
    b.roughness = r0 + (1 - r0) * f * 0.85; b.transparent = b.opacity < 0.999 || b.transmission > 0; b.depthWrite = !b.transparent || b.opacity > 0.9; b.needsUpdate = true; m.material = b;
  });
  S._hasGlass = has;
}
/* the small source link in the product pane: the site the default size was taken from, its name only; opens the page */
const SRCL = { map: null, asked: false, key: '' };
function srcLink() {
  const a = $('srcLink'); if (!a) return;
  if (!SRCL.map) { if (!SRCL.asked) { SRCL.asked = true; fetch('sources.json').then((r) => (r.ok ? r.json() : {})).then((m) => { SRCL.map = m || {}; SRCL.key = ''; srcLink(); }).catch(() => { SRCL.map = {}; }); } return; }
  const url = (S.source === 'box' && (SRCL.map[S.pkey] || SRCL.map[ovSlot()])) || '', key = url + LANG;
  if (key === SRCL.key) return; SRCL.key = key;
  if (!url) { a.hidden = true; a.removeAttribute('href'); return; }
  let host = ''; try { host = new URL(url).hostname.replace(/^www\./, ''); } catch {}
  a.href = url; a.textContent = L('출처 · ', 'Source · ') + host; a.title = url; a.hidden = !host;
}
function refresh(o = {}) {
  srcLink();
  EDGE = 0.05 + (S.place === 'desk' ? 0 : prodBack()); // the table's or counter's front edge: further out from the product when it is set back
  if (typeof PEN !== "undefined") PEN.ver++; // the pen keeps a still drawing until something changes
  { const k = S.source + '|' + S.pkey, st = $('fileStatus'); if (refresh.pk !== undefined && k !== refresh.pk && S.source !== 'model' && st && st.dataset.dyn) { delete st.dataset.dyn; st.textContent = L('SolidWorks·Rhino 모델은 STL이나 OBJ로 내보내면 들어가요. 단위는 크기를 보고 추정해요.', 'Export SolidWorks or Rhino models as STL or OBJ. The unit is guessed from the size.'); } refresh.pk = k; } // another product chosen: the note about the last file goes back to the standing one
  if (S.source === 'box' && S.look === 'tv') { const t = tvScreen(), h = t.sh + 2 * t.b + t.standH; if (S.h !== h) { S.h = h; o = { ...o, rebuild: true }; } } // a TV's stand comes and goes with the wall
  if (S.source === 'box' && S.look === 'tshirt' && (dv('tsize') || 'auto') === 'auto') { const t = teeLay(), w = Math.round(t.W * 1000), h = Math.round(t.H * 1000), d = Math.round(t.D * 1000); if (S.w !== w || S.h !== h || S.d !== d) { S.w = w; S.h = h; S.d = d; o = { ...o, rebuild: true }; } } // sized to the person: a new person, a new size
  if (S.ceil.on && S.source === 'box' && S.look === 'pendant' && S.h !== S.ceil.h) { S.h = S.ceil.h; o = { ...o, rebuild: true }; } // a pendant hangs from the ceiling that is there
  applyFinish();
  const p = PERSONAS[S.persona], k = kind(); // an example keeps a place and a use that make sense for it, whatever was clicked or restored
  if (PLACE_OK[k] && !placeOk(S.place) && !isFurniture()) S.place = PLACE_OK[k][0];
  if (['plinth', 'air'].includes(S.place) && !placeOk(S.place)) S.place = 'floor'; // somewhere it can't go (a bed on a plinth): back on the floor
  if (S.action === 'dispense' && !canDispense()) S.action = 'press';
  if (k === 'dispenser') S.action = 'dispense';
  if (cmpOn()) { S.row = cmpRow(); S.pick = Math.max(0, S.row.findIndex((u) => u.k === S.pkey)); } else if (S.row && S.row[0] && S.row[0].k) { S.row = null; S.pick = 0; } // sizes side by side: the row is the family's, the one in use where it stands
  if (rowUnits()) { const m = rowMain(), u = S.row[m]; if (u && (u.w !== S.w || u.d !== S.d || u.h !== S.h)) S.row = S.row.map((x, i) => (i === m ? { ...x, w: S.w, d: S.d, h: S.h } : x)); } // the product's own size is the main unit's (a chest: the picked one; mockups: A)
  if (S.mode === 'compare' && heldKind() && !S.itemMode) S.mode = 'use'; // a thing held in the hand is never just stood beside the person
  if (lookOnly() && !lookAtIt() && !carried()) { if (S.mode !== 'compare') { S.itemMode = S.mode; S.mode = 'compare'; } } else if (S.itemMode) { S.mode = S.itemMode; S.itemMode = null; } // only looked at; the mode comes back after (on the plinth it can also be looked down at)
  for (const [k, d] of [['table', 720], ['desk', 740], ['counter', 850], ['vanity', 1000], ['plinth', 900], ['air', 1000]]) SURF[k] = clamp((S.surf && S.surf[k]) || d, ...(SURF_LIM[k] || [0, 3000])) / 1000; // within its limits, a height kept from before included
  SURF.wall = Math.max(0, (wallMid()) / 1000 - dims().H / 2); // on the wall: its middle at the set height // the table, desk or counter it stands on, at its set height
  { const key = [S.pkey, S.place, S.mode, S.persona, S.posture, S.source].join('|'); if (key !== anim.key) { anim.key = key; Object.assign(anim, { played: false, phase: 'idle', reach: 1, open: 0, pour: 0, fill: 0, drink: 0, wave: 0 }); } } // a new setup starts at rest
  if (S.place !== S.pvPlace) { S.pvPlace = S.place; S.pv = null; } // a new place: the person shown as that place has it
  if (S.source === 'box' && (S.shape === 'glasses' || S.shape === 'sunglasses')) { const g = glassesSize(); S.w = Math.round(g.W * 1000); S.h = Math.round(g.H * 1000); } // set by the lenses and rims
  S.height = clamp(S.height, p.hr[0], p.hr[1]); S.bmi = clamp(S.bmi, bmiLo(p, S.height), bmiHi(p, S.height)); // within the real range for this kind of person
  S.A = anthro(p, S.height, S.bmi);
  if (S.source === 'box' && S.look === 'micstand' && dv('mauto') !== 'off') { const A = S.A, mouth = A.seated ? 0.57 + (A.H - A.hipY) - 0.7 * A.headH : A.H - 0.7 * A.headH, want = clamp(Math.round(((mouth + (S.style === 'vintage' ? 0.1 : -0.005)) / S.scale) * 200) * 5, 900, 1900); if (want !== S.h) { S.h = want; o = { ...o, rebuild: true }; } } // a mic stand set so the mic is at this person's mouth
  if (detKind() === 'office') { const lo = dv('gasMin'), hi = Math.max(dv('gasMax'), lo), want = clamp(Math.round(((S.A.popliteal + 0.01) / S.scale) * 200) * 5, lo, hi); if (want !== S.h) { S.h = want; o = { ...o, rebuild: true }; } } // the gas lift set for this person, within its range
  if (typeof carKind === 'function' && carKind() && product.children.length && carSig() !== S._carSig) o = { ...o, rebuild: true }; // the seat slid to this person's legs, the belt on or off
  seatSetup(p);
  buildBody(S.A, p);
  if (o.rebuild) { anim.fill = 0; anim.open = 0; }
  { const rk = (rowProp() || cmpOn() || storeRowOn()) && rowUnits() ? JSON.stringify(S.row) + (cmpOn() ? 'c' : '') : ''; if (rk !== builtRow) { builtRow = rk; o = { ...o, rebuild: true }; } } // mockups beside the main one come and go with the place (none in the hands or at the desk)
  if (o.rebuild || S.place === 'head' || S.place === 'back' || S.look === 'backpack' || (S.source === 'box' && S.look === 'sbag') || (S.source === 'box' && (S.look === 'watch' || S.look === 'cast'))) { buildProduct(); glassTune(); } // worn things are fitted to this person
  buildSurface();
  buildChair(S.A);
  S.torsoBack = 0;
  layoutHuman();
  layoutProduct(); sunFit(); if (typeof carBeltOn === 'function') { carBeltOn(); csHarnessOn(); } // also takes the belt away when the next product is no car
  hugLayout(); // hugging the desk mirror: leant in and sat so the chin rests on it
  { const on = S.guides && S.view !== 'first' && S.mode === 'use' && !isFurniture() && !(typeof petOn === 'function' && petOn()) && !(S.source === 'box' && ['ballfield', 'pitch', 'track', 'rink', 'tennis', 'bcourt', 'bdcourt', 'green', 'pool', 'bowlane', 'bring', 'minigolf'].includes(S.look)) /* standing on a field or court: no distance to it */ && (S.place === 'wall' || viewDistOn() || GAP_NOW != null); distLine.visible = on; // the viewing distance, drawn on the floor beside the person
    if (on) { const z0 = S.place === 'wall' ? wallFace() : !viewDistOn() && GAP_NOW != null ? floorFront() : 0, d = S.place === 'wall' ? wallDist() : viewDistOn() ? viewDist() : GAP_NOW, hw = (() => { const b = new THREE.Box3().setFromObject(human); if (chair.visible) b.union(new THREE.Box3().setFromObject(chair)); return b.isEmpty() ? 0.26 : b.max.x - human.position.x; })(), x = human.position.x + (S.A && S.A.seated ? Math.max(0.32, hw + 0.08) : 0.1), y = 0.002, t = 0.06; // standing: from the toes of the near foot straight to the product; seated: beside the person, clear of a wheelchair's wheels
      distLine.geometry.setFromPoints([new V3(x, y, z0), new V3(x, y, z0 + d), new V3(x - t, y, z0), new V3(x + t, y, z0), new V3(x - t, y, z0 + d), new V3(x + t, y, z0 + d)]); distLine.userData = { at: new V3(x, y, z0 + d / 2), d }; } }
  { const c = S.ceil; ceiling.visible = !!c.on; if (c.on) { const key = [c.w, c.d, c.t || 9.5, ceilPitch()].join(); if (ceiling.userData.key !== key) { ceiling.userData.key = key; ceilShape(c.w / 1000, c.d / 1000, (c.t || 9.5) / 1000, ceilPitch()); } ceiling.position.set(human.position.x / 2, c.h / 1000, human.position.z / 2); } } // the ceiling, centred between the person and the product; pitched, a gable: the height is at the eaves, the middle rises
  human.updateMatrixWorld(true);
  product.updateMatrixWorld(true);
  S.E = evaluate();
  if (typeof loftDeskSit === 'function' && loftDeskSit() && dv('ldfit') !== 'set' && !S._ldtBusy && S.E && S.E.land) { const v = clamp(Math.round(((S.E.land.elY - 0.03) / S.scale) * 100) * 10, 400, 800); if (Math.abs(v - (S._ldt ?? 740)) > 5) { S._ldt = v; S._ldtBusy = true; try { refresh({ ...o, rebuild: true }); } finally { S._ldtBusy = false; } return; } } // the loft's desk fitted to the seated elbow, once per change
  if (S.source === 'box' && S.look === 'loft' && S.E && S.A) { // under the deck: room over the head of whoever uses the lower level (at the desk, sitting up in the bunk, or standing under it)
    const low = dv('ldesk') === 'off' ? 'none' : (dv('lower') ?? 'desk'), sc = S.scale, deck = Math.min(+(dv('deckH') ?? 1400) / 1000, S.h / 1000 - 0.3) - 0.045, H = S.A.H;
    let top = null, k = '', base = 0;
    if (low === 'desk' && loftDeskSit()) { top = S.E.land.eyeY + 0.115 * H / 1.7; base = 0; k = L('앉으면', 'seated'); }
    else if (low === 'bed') { base = 0.45; top = base * sc - 0.03 * sc + 0.53 * H; k = L('아래 침대에 앉으면', 'sitting up in the lower bunk'); } // the sitting height off the mattress, sunk a little into it
    else if (low === 'none') { top = H + 0.02; k = L('아래에 서면', 'standing under it'); }
    else if (low === 'desk') { top = H * 0.53 + 0.45 * sc; k = L('책상에 앉으면', 'seated at the desk'); }
    if (top != null) {
      const c = deck * sc - top, lv = c < 0.01 ? (low === 'none' ? 'warn' : 'bad') : c < 0.08 ? 'warn' : 'good', need = Math.ceil(((top + 0.08) / sc + 0.045) * 100) * 10, gapMm = mmi(c);
      const tip = lv === 'good' ? '' : need > 2000 ? L(' — 이 키로는 아래층을 쓰기 어려워요', ' — too tall for the lower level') : L(` — 침대 바닥을 ${need}mm 이상으로 올리세요`, ` — raise the deck to ${need} mm or more`);
      S.E.checks.push({ k: L('머리 위 여유', 'Headroom'), v: c < 0 ? (low === 'none' ? L(`${k} 머리가 침대 바닥에 ${mmi(-c)}mm 걸려요${tip}`, `${mmi(-c)} mm of the head hits the deck ${k}${tip}`) : L(`${k} 머리가 침대 바닥보다 ${mmi(-c)}mm 높아 ${low === 'desk' ? '몸을 숙이거나 의자를 빼서 앉아요' : '몸을 앞으로 숙여 앉아요'}${tip}`, `${k}, the head stands ${mmi(-c)} mm above the deck: ${low === 'desk' ? 'bent over, or sat back from the desk' : 'bent forward'}${tip}`)) : L(`${k} 머리 위로 침대 바닥까지 ${gapMm}mm${tip}`, `${gapMm} mm from the head to the deck ${k}${tip}`), level: lv }); if (RANK[lv] > RANK[S.E.verdict]) S.E.verdict = lv;
    }
  }
  if (S.source === 'box' && S.look === 'showerbooth' && S.mode === 'use' && S.E && S.A && !S.A.seated && !carried()) { // standing on the tray under the rain head
    const sc = S.scale, hb = (S.h / 1000 - 0.125) * sc, c = hb - (S.A.H + 0.045 * sc), lv = c < 0 ? 'bad' : c < 0.05 ? 'warn' : 'good', need = Math.ceil(((S.A.H + 0.045 * sc + 0.05) / sc + 0.125) * 100) * 10;
    S.E.checks.push({ k: L('머리 위 여유', 'Headroom'), v: c < 0 ? L(`샤워 헤드가 머리에 ${mmi(-c)}mm 걸려요 — 부스 높이 ${need}mm 이상이거나 헤드를 높게 다세요`, `the rain head is ${mmi(-c)} mm into the head — a ${need} mm booth, or the head set higher`) : L(`샤워 헤드까지 ${mmi(c)}mm${lv === 'warn' ? ' · 빠듯해요' : ''}`, `${mmi(c)} mm to the rain head${lv === 'warn' ? ', tight' : ''}`), level: lv }); if (RANK[lv] > RANK[S.E.verdict]) S.E.verdict = lv;
  }
  if (S._deskFit && S.E && S.E.land) { S._deskFit = false; const v = clamp(mmi(S.E.land.elY - 0.02 - 0.0) , 600, 1300); setDimEffective('h', v); S.ctrl = S.h; return refresh(o); } // the standing desk set to sit or stand: its top just under that elbow
  if (S.E && !isFurniture()) { const E = S.E; seatFeet(S.A, (k, v, level) => E.checks.push({ k, v, level: level === 'warn' ? 'info' : level })); } // seated on a chair at a table, desk or counter: do the feet reach the floor (said, but it is the chair's doing, not the product's)
  ceilChecks(S.E);
  kitChecks(S.E); ovBuild(); // in a kitchen: what is over, beside and behind it; other sizes outlined over it
  planHands();
  for (let i = 0; i < 4; i++) { const need = torsoNeed(); if (need < 0.003) break; S.torsoBack += need + 0.01; layoutHuman(); layoutProduct(); hugLayout(); human.updateMatrixWorld(true); product.updateMatrixWorld(true); S.E = evaluate(); planHands(); } // a big belly: stood back till the hands are clear of it
  bellyReach(S.E); reachHint(S.E);
  if (S.mode === 'use' && S.A && !S.A.seated && !S.squatD && !S.kneel && !S.handShort) { const tb = S.torsoBack, f0 = faceNeed(); let f = f0; // the arm across the face: stood back, 3 cm at a time, till the hand and forearm pass clear of it
    for (let i = 0; i < 10 && f > 0; i++) { S.torsoBack += 0.03; layoutHuman(); layoutProduct(); hugLayout(); human.updateMatrixWorld(true); product.updateMatrixWorld(true); S.E = evaluate(); ceilChecks(S.E); kitChecks(S.E); planHands(); bellyReach(S.E); if (S.handShort || S.squatD || S.kneel) { f = 1; break; } f = faceNeed(true); if (f === 1) break; }
    if (f0 > 0 && f > 0) { S.torsoBack = tb; layoutHuman(); layoutProduct(); hugLayout(); human.updateMatrixWorld(true); product.updateMatrixWorld(true); S.E = evaluate(); ceilChecks(S.E); kitChecks(S.E); planHands(); bellyReach(S.E); }
    if (f0 > 0) reachHint(S.E); S._face = f0 > 0 ? S.torsoBack - tb || -1 : 0; }
  if (S.mode === 'use' && S.A && !S.squatD && !S.kneel && !S.handShort && S.view !== 'first' && foldAngle() < foldMin()) { // the arm folded up tight against the chest: a small step back, 2 cm at a time, till the elbow opens; never so far the back has to bend for it
    const go = (b) => { S.torsoBack = b; layoutHuman(); layoutProduct(); hugLayout(); human.updateMatrixWorld(true); product.updateMatrixWorld(true); S.E = evaluate(); ceilChecks(S.E); kitChecks(S.E); planHands(); bellyReach(S.E); }, tb = S.torsoBack, fx = S.E ? S.E.flex : 0; let ok = tb;
    for (let i = 1; i <= 9; i++) { go(tb + 0.02 * i); if (S.handShort || S.squatD || S.kneel || (S.E && S.E.flex > fx + 0.5)) break; ok = S.torsoBack; if (foldAngle() >= foldMin() + 6) break; }
    if (S.torsoBack !== ok) go(ok); reachHint(S.E); }
  leanLess(S.E);
  { const E = S.E, high = () => { const P = basePose(S.A, PP(), 0, 1), g = handGoal(S.plan, -1, P, P.shR), y = g ? g.W.y : S.E.targetLocal ? S.E.targetLocal.y : 0; return y > 0.53 * S.A.H; }; // from the waist up: a step closer, as far as the feet and the body have room, before the back bends (or the hand gives up)
    if (S.mode === 'use' && S.A && !S.A.seated && !PP().seated && E && (E.flex > 5 || S.handShort) && !S.squatD && !S.kneel && ['wall', 'floor'].includes(S.place) && S.source === 'box' && !poleHeld() && !ladderOn() && S.plan && ['press', 'bar', 'pull', 'grip'].includes(S.plan.kind) && !S.plan.paint && S.E.targetLocal && high()) {
      const go = (b) => { S.torsoBack = b; layoutHuman(); layoutProduct(); hugLayout(); human.updateMatrixWorld(true); product.updateMatrixWorld(true); S.E = evaluate(); ceilChecks(S.E); kitChecks(S.E); planHands(); bellyReach(S.E); leanLess(S.E); }, tb = S.torsoBack, cost = () => (S.handShort ? 100 : S.E.flex || 0), c0 = cost(); let ok = tb, best = c0;
      for (let i = 1; i <= 16 && best > 5; i++) { if (standRoom() < 0.02) break; go(tb - 0.02 * i); if (S.squatD || S.kneel || !S.E || !S.plan || (c0 < 100 && faceNeed() > 0) /* a handle up at a child's face: better reached than given up */ || torsoNeed() > 0.003 || cost() > best) break; if (cost() < best) { ok = S.torsoBack; best = cost(); } }
      if (S.torsoBack !== ok) go(ok); reachHint(S.E); } }
  if (S.E && S.E.flex > 0 && S.mode === 'use' && !carried() && !S.squatD && !S.kneel && S.A.chair !== 'product' && (grabbable() || (S.plan && S.plan.kind === 'look'))) { const P0 = basePose(S.A, PP(), S.E.flex, 1); if (!S.plan || !(handGoal(S.plan, -1, P0, P0.shR) || handGoal(S.plan, 1, P0, P0.shL))) S.E.flex = 0; } // only looked at, no hand going to it: no reason to lean
  if (S.E && S.E.flex > 0 && S.mode === 'use' && !carried() && !S.squatD && !S.kneel && S.A.chair !== 'product' && !['hand', 'head', 'back'].includes(S.place) && S.plan && !handGoes()) S.E.flex = 0; // out of reach, the hand stays down: stood (or sat) up straight, not bowed for nothing
  if (S.plan && S.plan.kind === 'flat' && S.A && S.A.seated && S.E && S.E.flex > 16) { S.plan = { kind: 'look' }; S.E.flex = 0; } // sat too far back for the hands to rest on the table (a child in a deep chair): they stay in the lap
  if (S.handShort && S.A && S.A.chair === 'wheel' && S.plan && S.E && S.E.flex > 3 && ['press', 'bar', 'bar2', 'pull', 'grip', 'flat', 'pot2'].includes(S.plan.kind)) { // nowhere near it even leant right out: sat upright, the arm out toward it; further off than half a metre, the hands stay down (the check says how far it falls short)
    const t = S.pressLocal || S.plan.grip || S.E.targetLocal; const o = t && t.distanceTo ? t.distanceTo(basePose(S.A, PP(), S.E.flex, 1).shR) - S.A.upperArm - S.A.forearm : 0; if (o > 0.27) { S.plan = { kind: 'look', far: o > 0.5 }; S.E.flex = 0; } }
  if (S.source === 'box' && S.look === 'bpmH' && S.A && S.A.seated && S.E && S.E.flex > 18 && S.plan && S.plan.kind === 'press') { S.plan = { kind: 'look' }; S.E.flex = 0; const E = S.E; E.checks = E.checks.filter((x) => x.k !== L('손 닿기', 'Reach')); E.checks.unshift({ k: L('손 닿기', 'Reach'), v: L('앉은 어깨가 낮아 팔이 본체에 걸려 버튼에 닿지 않아요 · 더 높은 의자나 도움이 필요해요', 'the seated shoulder is too low: the arm meets the housing before the button · a higher seat or a helper is needed'), level: 'bad' }); E.verdict = 'bad'; E.summary = E.checks[0].v; } // no arm through the machine
  if (S.plan && S.plan.paint && S.E) S.E.flex = 0; // painting at an easel: stood up, the arm out to the canvas
  if (FOOT.on && S.E) S.E.flex = 0; // a pedal: stood up straight, only the foot goes out
  if (S.plan && (S.plan.kind === 'pot2' || (S.plan.kind === 'bar' && S.source === 'box' && (S.look === 'kettle' || S.look === 'blender' || S.look === 'wpitch' || S.look === 'teapot' || S.look === 'moka'))) && S.E && S.mode === 'use' && !carried()) S.E.flex = potFlex(S.E.flex || 0); // the hands out at the handles: lean till the wrists get there
  const pose = poseNow(); S.pose = pose;
  applyPose(pose);
  if (lyingOnBed() || matLie() || (typeof tentIn === 'function' && tentIn('lie'))) { layoutHuman(); human.updateMatrixWorld(true); } // laid down by the body as it now lies, not by the pose it had before
  placeExtras(pose);
  if (typeof carKind === 'function' && S.E && carKind()) carChecks(S.A, S.E);
  lieLenCheck(S.E); // lying back: the feet against the foot end, on the posed body
  if (S._relayout && !S._relBusy) { S._relBusy = true; try { for (let i = 0; i < 4 && S._relayout; i++) { S._relayout = false; refresh(o); } } finally { S._relBusy = false; S._relayout = false; } return; } // laid out again: sat back from a loft's desk
  if (typeof lyingFlat === 'function' && lyingFlat() && !S._lieBusy) { const key = [S.persona, S.height, S.bmi, S.pkey, S.scale].join('|'); if (key !== S._lieKey) { S._lieKey = key; S._lieBusy = true; try { refresh(o); } finally { S._lieBusy = false; } return; } } // lying in bed or in a tent: laid out again once this body's pose is on it (the first pass measured the last one)
  if (S.source === 'box' && ['pinmic', 'medal', 'earbud', 'earpiece', 'headset'].includes(S.look) && S.place === 'head') { human.updateMatrixWorld(true); buildProduct(); placeExtras(pose); } // a pin mic is laid on this body's skin: built again on the pose just set
  if (typeof S.cmp === 'string') { S.cmps = PERSONAS[S.cmp] ? [S.cmp] : []; S.cmp = false; } // an older code: one person to compare with, now one of several
  if (!CMP.busy && cmpWant()) { cmpBuild(); CMP.busy = true; try { return refresh(o); } finally { CMP.busy = false; } } // a person to compare with: their poses worked out first, then this one's again
  if (!CMP.busy && !cmpWant()) cmpClear();
  if (!CMP.inB) { reachBuild(); if (cmpWant() && S.E) S.E.checks.push(...CMP.infos); eyeLinesBuild(); }
  scene.updateMatrixWorld(true);
  renderChecks(); renderDims(); updateTags(); syncUI(); updateToast();
  if (o.refit === 'soft' ? softFit() : o.refit) fitView();
  scheduleCommit();
}
/* who sits where: on the product (a chair being checked), or on their own seat at a table */
function seatSetup(p) { const ld = typeof loftDesk === 'function' && loftDesk(), sm = S.seatMode; if (ld && dv('lchair') === 'low') S.seatMode = 'fit'; try { seatSetup0(p); } finally { S.seatMode = sm; } const A = S.A; if (ld && dv('lfoot') === 'on' && A.seated && A.chair === 'prop' && !A.footrest) { const g = Math.round((A.seatTop - A.popliteal) * 100) / 100; if (g > 0.02) A.footrest = { y: g, z: A.thigh * 0.92 - 0.01, step: true }; } // the loft's desk: a low chair fitted to the person, a footrest as high as the feet hang
  if (A.seated && (S.step || 0) > 0 && A.chair !== 'wheel' && !A.footrest && A.thighA == null && !A.lounge) A.footrest = { y: S.step / 1000, z: A.thigh * 0.92 - 0.01, step: true }; } // a step stool under the feet: they rest on it
function seatSetup0(p) {
  const A = S.A, st = furn(), onSeat = S.shape === 'chair' && isFurniture() && S.mode === 'use';
  Object.assign(A, { thighA: null, headRecline: null, seatFrontRel: null, seatSlope: 0, recliner: false }); // a lounge chair's own leg and head posture, off for every other seat
  if (seatSpecial(A)) return; // lying on a sun lounger, sitting on a patio chair
  if (p.seated && !onSeat) { A.seatEdge = A.thigh; return; } // stays in the wheelchair at tables and counters
  if (onSeat) { // sits on the chair being checked; a wheelchair user moves across and parks the wheelchair beside it
    const P = dims(), round = st === 'stool' || st === 'pstool', hipZ = round ? -P.D / 2 + 0.03 : st === 'beanbag' ? Math.max(-0.42 * P.D, 0.07 - A.thigh) /* short thighs: sat nearer the front, the knees over its edge */ : Math.max(-P.D + (st === 'sofa' || st === 'armchair' ? 0.05 : st === 'chair' ? 0.02 : 0) + 0.0756 * A.H, 0.035 * A.H - A.thigh); // the knees (and the calves under them) just past the front edge, but never the back into the backrest (a sofa's back cushion stands 5 cm proud of the seat's back): this body's depth behind its hips, 13 cm at 172
    Object.assign(A, { seated: true, chair: 'product', seatTop: P.H, hipZ, seatEdge: round ? P.D / 2 - 0.03 : -hipZ, seatRound: round ? { zc: -0.03, R: P.D / 2 } : null, footrest: null, lounge: st === 'beanbag', parked: !!p.seated }); // seatRound: a round seat's middle (from the hips) and radius
    if (st === 'office' && dv('ofoot') === 'ring') { const k = S.scale; A.footrest = { y: clamp(+dv('ofootH') / 1000, 0.1, 0.32) * k, z: (-P.D / 2 + ((OFOOT.r0 + OFOOT.r1) / 2 - 0.03) * k) - hipZ - 0.03 }; } // the feet on the chair's own ring
    if (st === 'office' && dv('ofoot') === 'stool') A.footrest = { y: (+dv('ofootH') / 1000) * S.scale, z: A.thigh * 0.92 - 0.01, step: true }; // a footrest box on the floor in front
    if (st === 'carseat') { const k = S.scale, f = carseatFrame(P.W / k, P.D / k, P.H / k), sn = Math.sin(f.rec), cs = Math.cos(f.rec), bo = dv('kid') === 'on' ? CSK.off : 0.1, qy = f.piv.y + bo * sn, qz = f.piv.z + bo * cs, hz = Math.max((qz + ((0.0756 * A.H - 0.01) / k - ((P.H + 0.055 * A.H) / k - qy) * sn) / cs) * k, (dv('kid') === 'on' ? -0.09 : -0.02) * k + (dv('kid') === 'on' ? 0.05 : 0) * A.H - A.thigh); /* the hips as far out from the reclined backrest's face as this body is deep behind them, the foam giving a centimetre; short thighs sit forward till the knees clear the cushion's front */ A.hipZ = hz; A.seatEdge = -hz; A.footrest = f.wheels ? { y: 0.2 * k, z: A.thigh * 0.8 + 0.12 } : dv('kid') === 'on' ? { y: Math.max(0, P.H + 0.05 * A.H - A.shank * 0.93 - (A.ankleY || 0.06)), z: A.thigh + A.shank * 0.3 } : { y: 0, z: A.thigh + A.shank * 0.62 }; } // a child in a child seat: the knees bent over its front edge, the feet hanging just ahead of them // back against the backrest; the feet on the scooter's deck, or out ahead as in a car
    if (st === 'lounge') { let k = S.scale, f = loungeFrame(P.W / k, P.D / k, P.H / k), sn = Math.sin(f.rec), cs = Math.cos(f.rec), tn = Math.tan(f.tilt), top = f.bp.y + 0.03, hz = 0; for (let it = 0; it < 3; it++) { hz = (f.bp.z + 0.05 * cs + ((0.0756 * A.H - 0.004) / k - (top + 0.055 * A.H / k - f.bp.y - 0.05 * sn) * sn) / cs) * k; top = f.sp.y + (hz / k - f.sp.z) * tn; } /* the hips as far out from the reclined back cushion's face as this body is deep behind them, and on the tilted seat's top where they are, the down giving 2 cm */ A.hipZ = hz; A.seatEdge = -hz; A.seatTop = top * k; A.seatSlope = tn; A.thighA = f.tilt; A.headRecline = f.ha; A.footrest = null;
      const reach = (h) => A.thigh * Math.cos(f.tilt) + Math.sqrt(Math.max(0, A.shank ** 2 - (f.oh * k + 0.01 + A.ankleY - (A.seatTop + 0.055 * A.H + A.thigh * Math.sin(f.tilt))) ** 2)) + h, clear = (f.sp.z * k + 0.05) - (hz + A.thigh * Math.cos(f.tilt)); // clear: how far the knees fall short of the seat's front edge
      if (clear > 0 && (!f.ott || reach(hz) < (f.oz - 0.265) * k)) { hz += clear; A.hipZ = hz; A.seatEdge = -hz; A.seatTop = (f.sp.y + (hz / k - f.sp.z) * tn) * k; } // the feet down on the floor: the hips slide forward till the knees are over the edge, not in the cushion
      A.seatFrontRel = { z: f.sp.z * k - hz, y: f.sp.y * k };
      if (f.ott) { const ky = A.seatTop + 0.055 * A.H + A.thigh * Math.sin(f.tilt), dy = f.oh * k + 0.01 + A.ankleY - ky, horiz = A.thigh * Math.cos(f.tilt) + Math.sqrt(Math.max(0, A.shank ** 2 - dy * dy)), near = (f.oz - 0.265) * k + 0.04 - hz, far = (f.oz + 0.265) * k - 0.02 - hz; A.otReach = { horiz, near, far }; A.footrest = { y: f.oh * k + 0.01, z: clamp(horiz, near, far) - 0.03, zMin: near - 0.04, zMax: far }; } } // sunk into the seat, back against the back, the thighs along it, the head back on the headrest; the heels on the ottoman where the shins reach
    if ((st === 'sofa' || st === 'armchair') && dv('srecl') === 'on') { const k = S.scale, rc = deg(SOFA_REC), sn = Math.sin(rc), cs = Math.cos(rc), qy = S.h / 1000 - 0.02 + 0.085 * sn, qz = -S.d / 1000 - 0.1 + 0.085 * cs, hz = (qz + ((0.0756 * A.H - 0.01) / k - ((P.H + 0.055 * A.H) / k - qy) * sn) / cs + 0.045) * k; A.hipZ = hz; A.seatEdge = -hz; } // reclined: the hips out from the laid-back cushion's face as far as this body is deep behind them, the back against it
    if ((st === 'sofa' || st === 'armchair') && dv('srecl') === 'on') { const k = S.scale, fy = (S.h / 1000 - SOFA_FOOT.drop) * k + 0.02, ky = A.seatTop + 0.055 * A.H, dy = fy + A.ankleY - ky, horiz = A.thigh + Math.sqrt(Math.max(0, A.shank ** 2 - dy * dy)), near = 0.06 * k - A.hipZ, far = (SOFA_FOOT.l - 0.02) * k - A.hipZ; A.footrest = { y: fy, z: clamp(horiz, near, far) - 0.03, zMin: near - 0.04, zMax: far }; A.headRecline = 0.25; A.recliner = true; } // a reclining sofa: the back laid back, the heels on the raised footrest where the shins reach
    if (st === 'toilet') { const hz = -Math.min(0.27 * S.scale, A.thigh - 0.05); A.hipZ = hz; A.seatEdge = -hz; } // a short thigh: sat forward, the knees over the bowl's front
    if (st === 'bench') { const hz = dv('bkind') === 'entry' ? -clamp(A.thigh - 0.07, 0.12, P.D - 0.1) : (-BENCH_SD + 0.155) * S.scale; A.hipZ = hz; A.seatEdge = -hz; } // an entry bench has no back: sat forward, the knees past its front edge // the back against the backrest // the hips over the opening, the back near the tank
    if (st === 'bike') { const b = bikeFrame(S.w / 1000, S.d / 1000, S.h / 1000), k = S.scale, hz = (b.saddle.z + 0.03) * k; A.hipZ = hz; A.seatEdge = 0.08; A.seatRound = null; A.parked = false; A.footrest = { side: (s) => { const pd = s < 0 ? b.pedR : b.pedL; return { x: s * (b.jet ? Math.abs(pd.x) : 0.1) * k, y: pd.y * k + 0.012, z: pd.z * k - hz - 0.1 }; } }; } // the hips over the saddle, a foot on each pedal (the ball of the foot on it)
    if (st === 'stool') { const ring = stoolRing(S.h / 1000, S.w / 1000, clamp(+dv('ringH') / 1000, 0.05, S.h / 1000 - 0.06)); A.footrest = { y: ring.y * S.scale + 0.009, z: -P.D / 2 + ring.r * S.scale + 0.015 - hipZ }; }
    return;
  }
  if ((S.posture !== 'sit' && !atDesk()) || st === 'sink' || st === 'drawer' || st === 'wardrobe') return; // at the desk everyone sits
  const kind = propKind(), pr = PROPS[kind], fit = S.seatMode === 'fit';
  const seat = fit ? fitSeat(A, kind) : S.seatH / 1000;
  const W = kind === 'chair' ? Math.max(0.42, A.hipW + 0.08) : pr.w, D = pr.d;
  const edge = kind === 'stool' ? D / 2 - 0.03 : Math.min(0.27, A.thigh - 0.06);
  const ring = kind === 'stool' ? stoolRing(seat, W, fit ? clamp(seat - A.popliteal, 0.15, seat - 0.2) : undefined) : null;
  Object.assign(A, { seated: true, chair: 'prop', prop: kind, seatTop: seat, seatEdge: edge, seatRound: kind === 'stool' ? { zc: -0.03, R: D / 2 } : null, propW: W, propD: D, ringY: ring ? ring.y : undefined, footrest: ring ? { y: ring.y + 0.009, z: edge - D / 2 + ring.r + 0.015 } : null });
}
/* "fit to the person": feet flat on the floor; a bar stool puts the elbows just under the bar top instead */
function fitSeat(A, kind) {
  if (kind === 'stool' && S.shape === 'desk' && isFurniture()) return clamp(dims().H - (0.055 * A.H + A.torso - A.upperArm) - 0.03, 0.45, 0.95);
  return A.popliteal + 0.005;
}

const UD_GROUPS = [['space', '접근 공간', 'Approach space', '다가가고, 다리가 들어가고, 옮겨 앉기', 'getting close, room for the legs, transfers'], ['load', '자세 부담', 'Posture load', '숙이거나 뻗거나 고개를 드는 정도', 'leaning, stretching, tilting the head'], ['ctrl', '조작 높이', 'Control height', '손이 일하는 높이와 쥐는 크기', 'where the hand works, what it grips'], ['etc', '크기와 참고', 'Size and notes', '', '']];
const UD_RE = [['space', /접근|무릎|휠체어|옮겨|틈|문 여는|타기|타고 내리기|팔걸이 간격|좌면 폭|어깨|품 넓이|사람|통로|계단 폭|머리와 간격|머리 위|천장|access|knee|wheelchair|transfer|gap|door swing|getting (in|on)|between arm|seat width|shoulders|headroom|ceiling|room round/i], ['load', /닿기|자세|시야|시선|일어나|등받이|팔걸이|모니터|좌면|앉는|안장|시트 높이|화면 (높이|거리)|발받침|걸터|헤드레스트|메기|들기|발판|멈췄|경사|단 높이|보폭|키보드|reach$|posture|view|gaze|getting up|back|arm|monitor|seat|saddle|screen (height|dist)|footrest|sitting|headrest|carry|holding|one hand|two hands|step|stopping|pitch|riser|stride|keyboard/i], ['ctrl', /높이|조작|버튼|손잡이|투입구|페달|핸들|출수|옷봉|쥐기|엄지|서랍|아랫칸|바닥|올린|height|control|button|handle|opening|pedal|rail|grip|grasp|thumb|drawer|bottom|lifted|wheel|slot/i]];
const udGroup = (k) => (UD_RE.find(([, r]) => r.test(k)) || ['etc'])[0];
function renderChecks() {
  const E = S.E;
  const rowsC = E.checks.map((c, i) => {
    const li = document.createElement('li'); li.dataset.i = i; if (c.level === 'warn' || c.level === 'bad') li.className = 'ckbad';
    const k = document.createElement('span'); k.className = 'k'; k.textContent = c.k;
    const v = document.createElement('span'); v.className = 'v';
    const pill = document.createElement('span'); setLv(pill, c.level);
    const t = document.createElement('span'); t.textContent = c.v;
    v.append(pill, t); li.append(k, v);
    return li;
  });
  $('checks').replaceChildren(...UD_GROUPS.flatMap(([g, ko, en, ko2, en2]) => { // read as universal design does: can they get to it, what does it ask of the body, is it at a height they can work
    const own = rowsC.filter((_, i) => udGroup(E.checks[i].k) === g); if (!own.length) return [];
    const hd = document.createElement('li'); hd.className = 'ckgrp'; hd.textContent = L(ko, en); const sm = document.createElement('small'); sm.textContent = L(ko2, en2); hd.append(sm); return [hd, ...own];
  }));
  for (const el of [$('pill'), $('tabPill')]) setLv(el, E.verdict);
  $('hudText').textContent = E.summary;
  { // what is being checked, at a glance, then the overall result
    const p = PERSONAS[S.persona], P = dims(), pl = S.supOff ? S.supPrev : S.place, on = pl && SURF[pl] != null && !['hand', 'head', 'back', 'floor'].includes(pl) ? ` ${Math.round((pl === 'wall' ? (winLook() ? winSill() : wallMid()) : SURF[pl] * 1000))}${uSp()}mm` : '';
    const rows = [[L('제품', 'Product'), `${prodName()} · ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}${uSp()}mm`], [L('사람', 'Person'), `${pLabel(p)} · ${L('키', 'height')} ${S.height}${uSp()}cm · ${S.A.seated ? L('앉음', 'seated') : L('서 있음', 'standing')}`],
      [L('놓는 곳', 'Placed'), isFurniture() ? L('바닥 (가구)', 'floor (furniture)') : `${placeLabel(pl) || '-'}${on}${S.supOff ? L(' · 보조 숨김', ' · support hidden') : ''}`], [L('보기', 'Mode'), `${S.mode === 'use' ? L('사용하기', 'In use') : L('나란히', 'Compare')} · ${L({ ko: '한국', intl: '국제', us: '미국', eu: '유럽', cn: '중국', jp: '일본' }[STD] + ' 신체 기준', { ko: 'Korean', intl: 'International', us: 'US', eu: 'European', cn: 'Chinese', jp: 'Japanese' }[STD] + ' body data')}${S.ceil.on ? L(` · 천장 ${S.ceil.h}mm`, ` · ceiling ${S.ceil.h} mm`) : ''}`]];
    const box = $('checkSum'); box.replaceChildren(...rows.map(([k, v]) => { const r = document.createElement('div'); r.className = 'row'; const a = document.createElement('b'); a.textContent = k; const b = document.createElement('span'); b.textContent = v; r.append(a, b); return r; }));
    // the overall result is not repeated here: the same line heads the list below
  }
}

/* what a check is about, on the person or the product: its label (in either language) to a place */
const CK_AT = [
  ['eye', ['시선', 'Gaze', '시야', 'View', '화면 높이', 'Screen height', '모니터 높이', 'Monitor height', '모니터 거리', 'Monitor distance', '모니터', 'Monitor', '렌즈', 'Lenses', '렌즈 중심', 'Lens centres']],
  ['head', ['머리 위', 'Headroom', '천장', 'Ceiling', '머리 크기', 'Head', '머리 폭', 'Head width', '머리에 맞춤', 'Fit', '머리와 간격', 'Room round the head', '헤드밴드', 'Headband', '크라운', 'Crown', '챙', 'Brim', '이어컵', 'Ear cups', '귀 구멍', 'Ear opening', '코에 얹힘', 'On the nose', '안경다리', 'Temples', '테 폭', 'Frame width', '착용', 'Worn']],
  ['hand', ['쥐기', 'Grasp', '한 손 쥐기', 'One-hand grip', '엄지 닿기', 'Thumb reach', '손과 비교', 'Against the hand', '손바닥에 올리기', 'On the palm', '한 손 들기', 'One hand', '양손 들기', 'Two hands', '들기', 'Holding', 'Carry', '반지 호수', 'Ring size', '보석', 'Stone', '밴드 폭', 'Band width', '손 닿기', 'Reach', '조작', 'Use', '사용', '손잡이', 'Handle', '출수 버튼', 'Dispense button', '핸들', 'Handlebar', '키보드 높이', 'Keyboard height', '문 손잡이', 'Door handle', '옷봉', 'Hanging rail', '엄지', '팔꿈치']],
  ['elbow', ['팔걸이', 'Armrests', '팔걸이 높이', 'Armrest height', '팔걸이 간격', 'Between armrests']],
  ['foot', ['오토만', 'Ottoman']],
  ['head', ['헤드레스트', 'Headrest']],
  ['knee', ['무릎 공간', 'Knee room', '좌면 깊이', 'Seat depth', '일어나기', 'Getting up']],
  ['foot', ['발받침', 'Footrest', '멈췄을 때', 'Stopping']],
  ['hip', ['좌면 높이', 'Seat height', '앉는 높이', '안장 높이', 'Saddle height', '좌면 폭', 'Seat width', '의자 차이', 'Stool gap', '옮겨 앉기', 'Transfer', '휠체어', 'Wheelchair', '휠체어 사용자', 'Wheelchair user', '등받이', 'Backrest']],
  ['back', ['메기', 'Carrying', '가방 폭', 'Bag width', '가방 길이', 'Bag length', '몸통', 'Body', '배', 'Belly', '품 넓이', 'Arm span', '자세', 'Posture']],
];
function ckAnchor(k) {
  let at = (CK_AT.find(([, ls]) => ls.includes(k)) || ['prod'])[0]; const pose = S.pose;
  if (at === 'prod' && isFurniture() && S.shape === 'desk' && /높이|height/i.test(k) && !/옷|rail|바닥|Bottom/i.test(k)) at = 'elbow'; // a table's or a counter's height: against the elbow
  if (at !== 'prod' && pose && human.visible) {
    const P = pose.P, A = S.A, arm = pose.arms[0];
    const v = at === 'eye' ? P.eye : at === 'head' ? P.headCenter.clone().addScaledVector(P.neckDir, A.headH * 0.3) : at === 'hand' ? arm.wr : at === 'elbow' ? arm.el : at === 'knee' ? P.legs[0].knee : at === 'foot' ? P.legs[0].ankle : at === 'hip' ? P.pelvis : P.pelvis.clone().lerp(P.neckBase, 0.45);
    return human.localToWorld(v.clone());
  }
  const b = new THREE.Box3().setFromObject(product); if (b.isEmpty()) return null;
  const c = b.getCenter(new V3()); return at === 'prod' && /높이|height|바닥|Bottom|옷봉/i.test(k) ? c.setY(b.max.y) : c; // a height: at the product's top
}
/* draw the view into the picture and circle what fails (warn or bad), one ring per place, the worst level */
let ckHiNow = -1; // the row picked out in the picture, kept while it is turned
function ckPrevDraw(hi = -1) {
  const E = S.E; if (!E) return; ckHiNow = hi;
  const src = renderer.domElement, cv = $('ckCv'), mk = marker.visible;
  marker.visible = false; drawScene(); marker.visible = mk;
  cam.updateMatrixWorld(); const sw = src.width, sh = src.height, px = (p) => { const q = p.clone().project(cam); return [((q.x + 1) / 2) * sw, ((1 - q.y) / 2) * sh, q.z]; };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; // cropped to the person and the product, with room round them, at 4:3
  for (const o of [product, human.visible ? human : null, chair]) { if (!o) continue; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) continue; for (let i = 0; i < 8; i++) { const [u, v] = px(new V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } }
  if (!Number.isFinite(x0)) { x0 = 0; y0 = 0; x1 = sw; y1 = sh; }
  const pad = 0.12 * Math.max(x1 - x0, y1 - y0); let cw = x1 - x0 + 2 * pad, ch = y1 - y0 + 2 * pad;
  if (cw / ch < 4 / 3) cw = (ch * 4) / 3; else ch = (cw * 3) / 4;
  if (cw > sw) { cw = sw; ch = (cw * 3) / 4; } if (ch > sh) { ch = sh; cw = (ch * 4) / 3; }
  const cx = clamp((x0 + x1) / 2 - cw / 2, 0, Math.max(0, sw - cw)), cy = clamp((y0 + y1) / 2 - ch / 2, 0, Math.max(0, sh - ch));
  const w = 720, h = 540; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d'), st = getComputedStyle($('stage')); x.clearRect(0, 0, w, h); x.drawImage(src, cx, cy, cw, ch, 0, 0, w, h);
  $('ckPrev').style.background = st.backgroundColor && st.backgroundColor !== 'rgba(0, 0, 0, 0)' ? st.backgroundColor : '';
  const marks = [];
  E.checks.forEach((c, i) => {
    if (c.level !== 'warn' && c.level !== 'bad') return;
    const p = ckAnchor(c.k); if (!p) return;
    const [u, v, z] = px(p); if (z > 1) return;
    const mx = clamp(((u - cx) / cw) * 100, 4, 96), my = clamp(((v - cy) / ch) * 100, 5, 95), m = marks.find((o) => Math.hypot((o.x - mx) * 4, (o.y - my) * 3) < 40); // within a ring's width: one ring
    if (m) { m.is.push(i); if (c.level === 'bad') m.lv = 'bad'; } else marks.push({ x: mx, y: my, lv: c.level, is: [i] });
  });
  const box = $('ckMarks');
  box.replaceChildren(...marks.map((m) => { const d = document.createElement('span'); d.className = `ckmark ${m.lv}${m.is.includes(hi) ? ' on' : ''}`; d.style.left = `${m.x}%`; d.style.top = `${m.y}%`; d.dataset.is = m.is.join(' '); const i = document.createElement('i'); i.textContent = '!'; d.append(i); return d; }));
  box.classList.toggle('focus', hi >= 0 && marks.some((m) => m.is.includes(hi)));
  const n = E.checks.filter((c) => c.level === 'warn' || c.level === 'bad').length;
  const turn = $('ckPrev').parentElement === $('ckSlot') ? L(' · 드래그해서 돌려 보세요', ' · drag to turn it') : '';
  $('ckCap').textContent = (n ? L(`살펴볼 곳 ${n}군데를 동그라미로 표시했어요`, `${n} to look at, circled`) : L('맞지 않는 곳이 없어요', 'Nothing fails')) + turn;
}

function renderDims() {
  const A = S.A, Lm = S.E.land, pre = S.A.seated ? L('앉은 ', 'Seated\n') : '';
  // two to a row, each pair on the same number of lines: in English the two-word names break after the first word (the eye height beside the arm length, the elbow beside the shoulder)
  const rows = [[`${pre}${L('눈높이', pre ? 'eye height' : 'Eye\nheight')}`, `${mmi(Lm.eyeY)}${uSp()}mm`], [L('팔 길이', 'Arm\nlength'), `${mmi(A.armLen)}${uSp()}mm`], [`${pre}${L('팔꿈치높이', pre ? 'elbow' : 'Elbow')}`, `${mmi(Lm.elY)}${uSp()}mm`],
    [`${pre}${L('어깨높이', pre ? 'shoulder' : 'Shoulder')}`, `${mmi(Lm.shY)}${uSp()}mm`], [L('손 길이', 'Hand\nlength'), `${mmi(A.hand)}${uSp()}mm`], [L('한 뼘', 'Hand\nspan'), `${mmi(A.span)}${uSp()}mm`]];
  $('dims').classList.toggle('sit', !!S.A.seated);
  $('dims').replaceChildren(...rows.map(([k, v]) => {
    const d = document.createElement('div');
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    d.append(dt, dd);
    return d;
  }));
}

const tgLabel = () => {
  const st = furn();
  if (st === 'bike') return L('안장', 'Saddle');
  if (st === 'sink' && S.look === 'basin') return L('볼 바닥', 'Bowl bottom');
  if (st === 'toilet') return L('좌면', 'Seat');
  if (st) return st === 'sink' ? L('개수대 바닥', 'Bowl bottom') : st === 'drawer' ? (drawerCols() ? L('문 손잡이', 'Door handle') : L('위 서랍', 'Top drawer')) : st === 'wardrobe' ? L('문 손잡이', 'Door handle') : S.shape === 'chair' ? L('좌면', 'Seat') : L('상판', 'Top');
  if (['rollator', 'luggage', 'trolley', 'stroller', 'cart', 'shoptrolley', 'wagon', 'boxcart', 'handtruck', 'mower', 'umbrellaL', 'cane', 'golfclub', 'hstick', 'kick', 'stickvac', 'broom', 'shovel', 'mop', 'squeegee'].includes(S.look) && S.source === 'box') return L('손잡이', 'Handle');
  if (lookCtrl()) return L('표시부', 'Display');
  if (S.source === 'box' && !cupInHand()) { const own = { podium: L('상판', 'Top'), locker: L('손잡이', 'Handle'), bin: L('투입구', 'Opening'), servebot: L('선반', 'Tray'), washer: dv('wact') === 'load' ? L('투입구', 'Opening') : null, fwaste: dv('op') === 'pedal' ? L('투입구', 'Opening') : null }[S.look]; if (own) return own; } // not a button: named for what the hand goes to
  return cupInHand() ? L('출수 버튼', 'Dispense button') : typedOn() ? L('키보드', 'Keyboard') : S.source === 'box' && holder.userData.handle ? L('손잡이', 'Handle') : L('조작부', 'Control');
};
function updateTags() {
  const p = PERSONAS[S.persona], P = dims();
  $('t-human').textContent = p.kind === 'wheel' ? L(`${pLabel(p)} · 앉은키 약 ${wheelSitCm(S.height)}cm`, `${pLabel(p)} · sitting height about ${wheelSitCm(S.height)} cm`) : `${pLabel(p)} ${fmtH(S.height)}${uSp()}cm`;
  $('t-prod').textContent = rowUnits() && S.row.length > 1 && stacked() ? L(`${prodName()} ${S.row.length}개 · 쌓은 높이 ${stackY().total}mm`, `${prodName()} ×${S.row.length} · ${stackY().total} mm stacked`) : rowUnits() && S.row.length > 1 ? L(`${prodName()} ${S.row.length}개 · 전체 폭 ${rowSpan().total}mm`, `${prodName()} ×${S.row.length} · overall ${rowSpan().total} mm`) : S.shape === 'ring' && S.source === 'box' ? L(`${prodName()} ${S.ringSize}호 · 폭 ${S.w}mm`, `${prodName()} · size ${S.ringSize} · ${S.w} mm band`) : (() => { const cs = S.source === 'box' && S.shape === 'cap' && holder.userData.capSize; if (cs) return `${prodName()} ${cs.w}×${cs.d}×${cs.h}`; const Q = unfolded() ? openDims() : P; return `${prodName()} ${mmi(Q.W)}×${mmi(Q.D)}×${mmi(Q.H)}`; })();
  $('t-prod').textContent = $('t-prod').textContent.replace(/(\d ?mm\)?) (?=\d+×)/, '$1 · '); // a name that ends in its own size (a 280 mm pan) is parted from the dimensions
  { const t = screenText(); if (t) $('t-prod').textContent += ` · ${t}`; } // the screen alone, corner to corner, the bezel left out
  if (S.source === 'box' && S.look === 'fmirror') $('t-prod').textContent += L(` · 거울 ${+dv('tilt') || 0}°`, ` · mirror ${+dv('tilt') || 0}°`);
  if (S.source === 'box' && S.look === 'dmirror') $('t-prod').textContent += L(` · 거울 ${+dv('tilt') || 0}°`, ` · mirror ${+dv('tilt') || 0}°`); // its angle, on its tag
  if (S.source === 'box' && S.look === 'door' && !rowUnits()) { const lf = doorLeaf(); if (+dv('jamb') > 0) $('t-prod').textContent += L(` · 문짝 ${mmi(lf.w)}×${mmi(lf.h)}`, ` · leaf ${mmi(lf.w)}×${mmi(lf.h)}`); } // the size with the frame, and the leaf inside it
  $('t-tg').textContent = S.place === 'hand' ? L(`손 ${mmi(S.A.hand)}mm · 한 뼘 ${mmi(S.A.span)}mm`, `Hand ${mmi(S.A.hand)} mm · span ${mmi(S.A.span)} mm`)
    : S.place === 'head' ? (S.shape === 'earbud' ? L(`귀 길이 약 ${mmi(0.26 * S.A.headH)}mm`, `Ear about ${mmi(0.26 * S.A.headH)} mm long`) : L(`머리 폭 ${mmi(0.68 * S.A.headH)}mm`, `Head ${mmi(0.68 * S.A.headH)} mm wide`)) : `${tgLabel()} ${mmi(controlWorld().y)}${uSp()}mm`;
}

const weightKg = () => S.bmi * (S.height / 100) ** 2;
function bodyLabel(b, p) {
  if (p.kind === 'child') return b < 14 ? L('마른 체형', 'slim build') : b < 18.5 ? L('보통 체형', 'average build') : L('통통한 체형', 'stocky build');
  if (p.kind === 'teen') return b < 17 ? L('마른 체형', 'slim build') : b < 23 ? L('보통 체형', 'average build') : L('통통한 체형', 'stocky build');
  return b < 18.5 ? L('모델 체형', 'model build') : b < 23 ? L('보통 체형', 'average build') : b < 27 ? L('통통한 체형', 'stocky build') : L('큰 체형', 'large build');
}
function segSet(id, key, val) { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset[key] === String(val))); }
function setNum(id, v) { const el = $(id); if (document.activeElement !== el) el.value = v; }

let dimR = null;
const NO_CTRL = new Set(['mitt', 'pethouse', 'whistle', 'megaph', 'thunder', 'mailbox', 'bglove', 'heavybag', 'bring', 'booth', 'tocup', 'racket', 'crate', 'skateboard', 'ski', 'pingpong', 'tennis', 'hoop', 'goal', 'boneph', 'earhook', 'earbud', 'umbrella', 'console', 'ladder', 'cardterm', 'beer', 'pet', 'servebot', 'dishwasher', 'lightswitch', 'atm', 'parkpay', 'vending', 'elevcall', 'doorlock', 'kiosk', 'book', 'frame', 'banner', 'aboard', 'signstand', 'snowman', 'teddy', 'pan', 'pot', 'kettle', 'cushion', 'pencase', 'lipstick', 'tube', 'cream', 'plate', 'dish', 'bowl', 'jar', 'plinthp', 'wallac', 'window', 'pendant', 'armlamp', 'monitor', 'pillow', 'shelf', 'dmirror', 'tv', 'ledmask']); // nothing on them to press: no controls section at all
/* slider range and step that suit the product's size: 1 mm for hand-held things, 5 mm for appliances, 10 mm for furniture */
const dimScale = (big) => (big <= 1000 && rowProp() ? { min: 1, max: 1000, step: 1 } /* mockup solids: up to a metre on the slider */ : big <= 300 ? { min: 1, max: 300, step: 1 } : big <= 1000 ? { min: 10, max: 1500, step: 5 } : big <= 3000 ? { min: 10, max: 3000, step: 10 } : big <= 30000 ? { min: 100, max: 30000, step: 50 } : { min: 1000, max: 150000, step: 100 });
const RING_DIMS = { w: { min: 1, max: 12, step: 0.5 }, d: { min: 0.8, max: 4, step: 0.1 }, h: { min: 0, max: 12, step: 0.5 } };
const furnHintText = () => ({
  toilet: L('H는 변기 시트 윗면 높이예요(보통 400~430mm). D는 벽에서 앞끝까지예요.', 'H is the top of the seat (usually 400–430 mm). D runs from the wall to the front.'),
  carseat: L('H는 방석 윗면 높이예요. 바퀴를 켜면 전동카트처럼 바닥판 위로 올라가요(약 520mm).', 'H is the top of the cushion. With wheels it sits up on a scooter deck (about 520 mm).'),
  lounge: L('H는 좌면 앞끝 높이예요. 등받이·좌면·헤드레스트 각도와 오토만은 디테일 사이즈에서 바꿔요.', 'H is the seat front. Recline, seat tilt, headrest angle and the ottoman are in Detail sizes.'),
  bike: L('H는 안장 높이예요(땅에서 안장 윗면까지). W는 핸들 폭, D는 앞뒤 바퀴 끝까지 길이예요.', 'H is the saddle height (ground to the top of the saddle). W is the handlebar width, D the length over both wheels.'),
  sink: L('H는 조리대 높이예요. 개수대 깊이는 200mm로 봐요.', 'H is the counter height. The bowl is 200 mm deep.'),
  coffee: L('H는 내린 상판 높이예요. 올리면 200mm 높아지고 소파 쪽으로 120mm 다가와요.', 'H is the lowered top. Lifted, it rises 200 mm and comes 120 mm toward the sofa.'),
  drawer: L('H는 전체 높이예요. 서랍 수는 높이에 맞춰 바뀌어요.', 'H is the overall height. The number of drawers follows the height.'),
  bar: L('H는 상판 높이예요. 앉기를 고르면 바 의자에 앉아요.', 'H is the top height. Pick Sit to perch on a bar stool.'),
  standing: L('H는 상판 높이예요. 전동 다리로 620~1270mm 사이에서 조절해요.', 'H is the top height. The motorized legs go from 620 to 1270 mm.'),
  beanbag: L('H는 앉아서 꺼졌을 때의 좌면 높이예요. 빈백 전체는 이보다 높아요.', 'H is the seat once it gives way under you. The bag itself is taller.'),
})[furn()] || (S.shape === 'chair' ? L('H는 좌면 높이예요. 사용하기에서는 사람이 직접 앉아요.', 'H is the seat height. In use, the person sits on it.') : L('H는 상판 높이예요. 사람 탭에서 서기·앉기를 바꿀 수 있어요.', 'H is the top height. Switch standing and sitting on the Person tab.'));
function syncUI() {
  if (typeof reachUI === 'function') reachUI();
  syncPenBtn(); syncGuidesBtn();
  const p = PERSONAS[S.persona], A = S.A, ring = S.shape === 'ring' && S.source === 'box';
  for (const b of $('personaChips').children) b.setAttribute('aria-pressed', String(b.dataset.persona === S.persona));
  { const c = S.ceil; for (const b of $('ceilOn').querySelectorAll('button')) b.setAttribute('aria-pressed', String((b.dataset.v === 'on') === !!c.on)); $('ceilRows').hidden = !c.on;
    if (!$('ceilStd').children.length) $('ceilStd').replaceChildren(...Object.keys(CEIL_STDS).map((k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.std = k; return b; }));
    for (const b of $('ceilStd').children) { const [mm, ko, en] = CEIL_STDS[b.dataset.std]; b.replaceChildren(L(ko, en), document.createElement('br'), `${mm / 10}`); /* the name, then the height under it: every chip on two lines alike */ b.setAttribute('aria-pressed', String(c.std === b.dataset.std && c.h === mm)); }
    for (const [id, k] of [['ceilH', 'h'], ['ceilW', 'w'], ['ceilD', 'd'], ['ceilT', 't'], ['ceilA', 'a']]) for (const e of [$(id), $(id + 'n')]) if (document.activeElement !== e) e.value = k === 'a' ? ceilPitch() : c[k] || 9.5; $('ceilReset').disabled = c.std === 'ko' && c.h === 2300 && c.w === 4000 && c.d === 4000 && (c.t || 9.5) === 9.5 && !c.a; }
  $('laySeg').hidden = !layable(); for (const b of $('laySeg').children) b.setAttribute('aria-pressed', String(b.dataset.v === (laidFlat() ? 'flat' : 'stand')));
  { const hex = '#' + new THREE.Color(prodCol()).getHexString(), c = new THREE.Color(hex), r = Math.round(c.r * 255), g = Math.round(c.g * 255), bl = Math.round(c.b * 255); // the color in every form, kept in step
    const sRGB = new THREE.Color(); sRGB.setHex(parseInt(hex.slice(1), 16), THREE.SRGBColorSpace); const R8 = parseInt(hex.slice(1, 3), 16), G8 = parseInt(hex.slice(3, 5), 16), B8 = parseInt(hex.slice(5, 7), 16);
    const k = 1 - Math.max(R8, G8, B8) / 255, cm = (v) => (k >= 1 ? 0 : Math.round(((1 - v / 255 - k) / (1 - k)) * 100));
    const set = (id, v) => { const e = $(id); if (document.activeElement !== e) e.value = v; };
    set('colHex', hex.toUpperCase()); set('colHex2', hex.toUpperCase()); $('colNow').style.background = hex; $('colDot').style.background = hex; set('colC', cm(R8)); set('colM', cm(G8)); set('colY', cm(B8)); set('colK', Math.round(k * 100)); set('colR', R8); set('colG', G8); set('colB', B8);
    if (!$('colSw').children.length) $('colSw').replaceChildren(...COL_SW.map((h) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = h || tok('--foam'); b.dataset.c = h; return b; }));
    { const nd = natDef(), b0 = [...$('colSw').children].find((b) => !b.dataset.c); if (b0) b0.style.background = nd || tok('--foam'); } // a product with a color of its own (a cart's red): the default swatch shows that color, not the orange
    const wd = whiteDef(), cur = S.color || (wd ? '#ffffff' : ''); // white things: no color picked shows on the white swatch; the orange one picks orange
    for (const b of $('colSw').children) { const h = b.dataset.c; b.title = h ? h.toUpperCase() : wd ? L('오렌지', 'Orange') : natDef() ? L('기본 (제품 고유색)', 'Default (its own color)') : L('기본 (오렌지)', 'Default (orange)'); b.setAttribute('aria-pressed', String(h ? h === cur : wd ? S.color === foamHex() : !S.color)); }
    $('colReset').disabled = !S.color; $('colPrev').disabled = COL_HIST.i <= 0; $('colNext').disabled = COL_HIST.i >= COL_HIST.list.length - 1; if (!$('colPop').hidden) syncColPop(hex); void r; void g; void bl; void sRGB; }
  for (const b of $('imgFitSeg').children) b.setAttribute('aria-pressed', String(b.dataset.v === (S.imgFit || 'fill')));
  for (const b of $('stdSeg').children) b.setAttribute('aria-pressed', String(b.dataset.std === STD));
  const est = STD_EST[STD].includes(S.persona), src = (STD_SRC_P[STD] && STD_SRC_P[STD][S.persona]) || STD_SRC[STD]; const wsit = wheelSitCm(PERSONAS.wheel.h); $('hLab').textContent = p.kind === 'wheel' ? L('체격', 'Body size') : L('키', 'Height'); $('stdSrc').textContent = p.kind === 'wheel' ? L(`앉은키 약 ${wsit}cm (${src[0]} · 추정값)`, `Sitting height about ${wsit} cm (${src[1]} · estimate)`) : L(`${est ? '추정값 · ' : ''}${src[0]} · 키 ${PERSONAS[S.persona].h}cm · BMI ${PERSONAS[S.persona].bmi}`, `${est ? 'Estimate · ' : ''}${src[1]} · height ${PERSONAS[S.persona].h} cm · BMI ${PERSONAS[S.persona].bmi}`);
  { const t = $('stdTag'); t.textContent = est ? L('추정치', 'Estimate') : L('통계', 'Statistics'); t.classList.toggle('est', est); }
  { const a = $('stdLink'), u = (STD_URL_P[STD] && STD_URL_P[STD][S.persona]) || STD_URL[STD]; let host = ''; try { host = new URL(u).hostname.replace(/^(www|view)\./, ''); } catch {} if (a) { a.hidden = !host; if (host) { a.href = u; a.title = u; a.textContent = L('신체 기준 출처 · ', 'Body data source · ') + host; } } }
  if (+$('hIn').min !== p.hr[0] || +$('hIn').max !== p.hr[1]) { $('hIn').min = p.hr[0]; $('hIn').max = p.hr[1]; }
  $('hIn').value = S.height;
  $('hRange').textContent = p.kind === 'wheel' ? L(`앉은키 약 ${wheelSitCm(S.height)}cm · 슬라이더로 몸 크기를 조절해요`, `Sitting height about ${wheelSitCm(S.height)} cm · the slider sets the body size`) : L(`키 범위 ${p.hr[0]}~${p.hr[1]}cm · ${pLabel(p)}의 실제 분포 안에서 골라요`, `Heights ${p.hr[0]}–${p.hr[1]} cm, the real-world range for this person`);
  if (document.activeElement !== $('hNum')) { $('hNum').value = fmtH(S.height); $('hNum').min = p.hr[0]; $('hNum').max = p.hr[1]; }
  const ticks = $('hTicks');
  if (ticks.dataset.p !== S.persona) {
    ticks.dataset.p = S.persona;
    ticks.replaceChildren(...p.ticks.map((v) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = v; b.dataset.v = v;
      b.addEventListener('click', () => { S.height = v; refresh(); });
      return b;
    }));
  }
  for (const b of ticks.children) b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.v - S.height) < 0.05));
  const kg = weightKg();
  { const h2 = (S.height / 100) ** 2; $('wIn').min = Math.ceil(bmiLo(p, S.height) * h2 * 2) / 2; $('wIn').max = Math.floor(bmiHi(p, S.height) * h2 * 2) / 2; } // a build range, not any number
  $('wIn').value = kg.toFixed(1);
  if (document.activeElement !== $('wNum')) { $('wNum').value = Math.round(kg * 2) / 2; $('wNum').min = $('wIn').min; $('wNum').max = $('wIn').max; }
  $('bmiOut').textContent = L(`BMI ${S.bmi.toFixed(1)} · ${bodyLabel(S.bmi, p)} · 몸 두께가 체형에 맞춰 바뀌어요`, `BMI ${S.bmi.toFixed(1)} · ${bodyLabel(S.bmi, p)} · body girth follows the build`);
  for (const b of $('presetChips').querySelectorAll('[data-preset]')) b.setAttribute('aria-pressed', String(S.source === 'box' && b.dataset.preset === S.preset));
  const fam = S.source === 'box' ? familyOf(S.pkey) : null; // a product with sizes: its chip lit, and its sizes to pick from
  for (const b of $('presetChips').querySelectorAll('[data-family]')) b.setAttribute('aria-pressed', String(b.dataset.family === fam));
  $('variantField').hidden = $('variantField2').hidden = !fam;
  if (fam) { $('cmpBtn').hidden = fam === 'trunkF'; /* one car, three places in it: nothing to compare */ $('cmpBtn').setAttribute('aria-pressed', String(!!S.cmp)); $('cmpBtn').textContent = S.cmp ? L('나란히 비교 끄기', 'Side by side: off') : L('나란히 비교', 'Side by side'); const lb = $('variantLbl2'), sized = FAMILIES[fam].sizes.every(([, ko]) => /\d/.test(ko)); lb.dataset.ko = sized ? '사이즈 종류' : '종류'; lb.dataset.en = sized ? 'Sizes' : 'Type'; lb.textContent = L(lb.dataset.ko, lb.dataset.en); } // sizes (13", No.4…) or kinds (salon / ring)
  syncExamples(); syncParts(); syncMine();
  { const slot = imgSlot(); $('imgField').hidden = !slot; if (slot) { $('imgLbl').textContent = slot === 'cap' ? L('내 이미지 · 모든 제품 공통 (자수는 PNG 추천)', 'Your image · on every product (PNG for embroidery)') : L('내 이미지 · 모든 제품 공통', 'Your image · on every product'); $('imgDel').hidden = !USER_IMG[slot]; } }
  $('setName').textContent = prodName(); $('setName').title = prodName(); // cut short in a narrow panel: the whole name on hover
  if (fam) { FAMILIES[fam].last = S.pkey; $('variantSeg').replaceChildren(...FAMILIES[fam].sizes.map(([k, ko, en]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.size = k; b.textContent = L(ko, en); b.setAttribute('aria-pressed', String(S.pkey === k)); return b; })); }
  $('variantSeg2').replaceChildren(...[...$('variantSeg').children].map((b) => b.cloneNode(true))); // the same sizes at the top of the Dimensions tab
  for (const vs of [$('variantSeg'), $('variantSeg2')]) { const n = vs.children.length, side = vs.id === 'variantSeg2' /* the narrow panel: no more than four to a row, nine as three by three */; vs.style.gridTemplateColumns = `repeat(${n > 4 ? (side ? (n === 9 ? 3 : Math.min(4, Math.ceil(n / 2))) : Math.ceil(n / 2)) : Math.max(n, 1)}, minmax(0, 1fr))`; vs.classList.toggle("odd", n > 4 && n % 2 === 1); } // many sizes (the TVs): two rows
  fitSegCols($('variantSeg2')); for (const vs of [$('variantSeg'), $('variantSeg2')]) { const on = vs.querySelector('[aria-pressed="true"]'); if (on && vs.scrollWidth > vs.clientWidth + 1) vs.scrollLeft = Math.max(0, on.offsetLeft - (vs.clientWidth - on.offsetWidth) / 2); } // a row wider than the panel: scrolled so the picked one shows
  segSet('langSeg', 'lang', LANG); segSet('shapeSeg', 'shape', S.shape); segSet('placeSeg', 'place', S.place); segSet('faceSeg', 'face', S.face); { const t = $('faceSeg').querySelector('[data-face="top"]'); t.disabled = S.source === 'box' && S.look === 'fridge'; if (t.disabled && S.face === 'top') S.face = 'front'; } // a fridge: its controls are on the door
  segSet('actSeg', 'act', S.action); // press or fill a cup: the one in use marked (this sat after a comment, so never ran)
  const isModel = S.source === 'model', fixedForm = isFurniture() || ring || ['cup', 'laptop', 'headphone', 'earbud'].includes(S.shape) || S.look === 'paper' || kind() !== 'free'; // these come only from the examples
  // the forms an example comes in (the cube: solid or frame; the object: sphere or cone); the plain box mockup, all of them
  const forms = !isModel && !fixedForm ? (PRESETS[S.pkey] && PRESETS[S.pkey].forms) || (S.pkey === 'box' ? Object.keys(FORMS) : null) : null;
  $('shapeField').hidden = !forms; $('sizeField').hidden = isModel || (S.source === 'box' && (S.shape === 'cap' || S.look === 'snowman' || S.look === 'teddy' || S.look === 'mushroom' || S.look === 'kettle')); // a cap is made to the head; a snowman's balls and a bear's size are set in the details
  if (forms) {
    for (const b of $('shapeSeg').children) {
      b.hidden = !forms.includes(b.dataset.shape);
      if (b.dataset.shape === 'box') { const solid = forms.includes('frame') && forms.length === 2; b.dataset.ko = solid ? '솔리드' : '큐브'; b.dataset.en = solid ? 'Solid' : 'Cube'; b.textContent = L(b.dataset.ko, b.dataset.en); }
    }
    $('shapeSeg').style.gridTemplateColumns = `repeat(${Math.min(3, forms.length)}, minmax(0, 1fr))`;
    $('shapeSeg').classList.toggle('big2', forms.length <= 3); // two or three forms: big words on the right, like stand and sit; the plain box's many stay small
  }
  if (!isModel) {
    const V = sizeUnit() || S, big = Math.max(V.w, roundBase() ? V.w : V.d, V.h), key = S.name + '|' + S.shape; // V: the mockup picked beside the main one, else the product
    if (!dimR || big > dimR.max || dimR.key !== key) dimR = { ...dimScale(big), key }; // kept steady while a slider is dragged
    const labels = ring ? [L('밴드 폭', 'Band'), L('두께', 'Thick'), L('보석', 'Stone')] : [L('W 폭', 'Width'), L('D 깊이', 'Depth'), L('H 높이', 'Height')];
    for (const [i, id, rid, k, v] of [[0, 'pW', 'rW', 'w', V.w], [1, 'pD', 'rD', 'd', roundBase() ? V.w : V.d], [2, 'pH', 'rH', 'h', V.h]]) {
      setNum(id, v);
      const r = $(rid), rg = ring ? RING_DIMS[k] : dimR;
      r.min = rg.min; r.max = rg.max; r.step = rg.step; r.value = v;
      $(id).step = ring ? rg.step : 1;
      $(id).previousElementSibling.previousElementSibling.textContent = labels[i];
    }
    $('pD').disabled = $('rD').disabled = roundBase();
    $('pW').disabled = $('rW').disabled = $('pH').disabled = $('rH').disabled = S.source === 'box' && (S.shape === 'glasses' || S.shape === 'sunglasses'); // eyewear: set the lenses in 세부 치수
    $('ringRow').hidden = !ring;
    { const g = !!S._hasGlass, go = S.gOp ?? 30, gf = S.gFr ?? 30; $('glassField').hidden = !g; if (g) { for (const [a, v] of [['gOpIn', go], ['gOpN', go], ['gFrIn', gf], ['gFrN', gf]]) if (document.activeElement !== $(a)) $(a).value = v; } panelVis(); }
    rrSync();
    if (ring) { $('ringIn').value = S.ringSize; $('ringOut').textContent = L(`${S.ringSize}호 · 안지름 ${ringD(S.ringSize).toFixed(1)}mm`, `size ${S.ringSize} · ${ringD(S.ringSize).toFixed(1)} mm inside`); }
    $('dimStep').textContent = ring ? L('반지는 0.1mm 단위 · 보석 0이면 민반지', 'Rings use 0.1 mm steps · stone 0 means a plain band') : L(`슬라이더 ${dimR.min}~${dimR.max}mm · ${dimR.step}mm 단위 · 숫자 칸은 1mm 단위로 입력`, `Slider ${dimR.min}–${dimR.max} mm in ${dimR.step} mm steps · type exact mm in the boxes`);
    { const V = sizeUnit() || S; $('dimReset').disabled = !S.base || (V.w === S.base.w && V.d === S.base.d && V.h === S.base.h && !rMoved()); }
  }
  $('sIn').value = Math.round(S.scale * 100);
  $('sOut').innerHTML = `${Math.round(S.scale * 100)}<small>%</small>`;
  const P = dims();
  $('sDims').textContent = L(`${isModel ? '모델' : '목업'} 실제 크기 ${mmi(P.W)} × ${mmi(P.D)} × ${mmi(P.H)} mm`, `${isModel ? 'Model' : 'Mockup'} actual size ${mmi(P.W)} × ${mmi(P.D)} × ${mmi(P.H)} mm`) + (screenText() ? ` · ${screenText()}` : '');
  { // controls: a plain solid (or an AI-made mockup) can have them switched off; only a dispenser offers filling a cup
    const offable = ctrlKind(); // anything with a button, tap or switch can have it off (a lamp starts off)
    $('ctrlField').hidden = (S.source === 'box' && (S.look === 'parcel' || NO_CTRL.has(S.look || S.pkey) || NO_CTRL.has(S.pkey) || !!(PRESETS[S.pkey] && PRESETS[S.pkey].noCtrl) || (typeof noMark === 'function' && noMark()))) || (carried() && S.place !== 'hand') || isFurniture() || typedOn() || laidFlat() || !(hasControls() || offable); // held in the hand too: its button can be on or off
    $('ctrlOnSeg').hidden = !offable; segSet('ctrlOnSeg', 'on', ctrlOff() ? '0' : '1');
    $('ctrlBody').hidden = ctrlOff();
    $('actSeg').hidden = !canDispense();
  }
  $('placeField').hidden = isFurniture() || S.place === 'head';
  for (const b of $('placeSeg').children) { b.disabled = !placeOk(b.dataset.place); if (b.dataset.place === 'back') { b.hidden = !['pack', 'bag'].includes(kind()); const sh = kind() === 'bag'; b.dataset.ko = sh ? '어깨에 메기' : '등에 메기'; b.dataset.en = sh ? 'On the shoulder' : 'On the back'; b.textContent = L(b.dataset.ko, b.dataset.en); } } // nobody carries a coffee machine around; a tablet is held or laid on the desk; an air purifier stands on the floor
  for (const b of $('actSeg').children) b.disabled = (b.dataset.act === 'dispense' && !canDispense()) || (b.dataset.act === 'press' && kind() === 'dispenser'); // only a dispenser fills a cup
  $('furnHint').hidden = !isFurniture();
  if (isFurniture()) $('furnHint').textContent = furnHintText();
  $('liftField').hidden = !liftTop();
  $('unitField').hidden = !rowOn();
  { const ok = expSurfOk(); $('expSurfRow').hidden = !ok; if (ok) { const n = surfName(); $('expSurfT').textContent = L(`${n[0]}도 함께`, `With the ${n[1]}`); } } // the export can take what it stands on
  syncDetail();
  { // the surface's own height, for a product set on a table, desk or counter
    const NM = { table: ['테이블', 'Table'], desk: ['책상', 'Desk'], counter: ['조리대', 'Counter'], vanity: ['젠다이 높이', 'Ledge height'], plinth: ['단상 H', 'Plinth H'], air: ['공중 높이', 'Height'], wall: ['벽 중심 높이', 'Wall centre'] };
    const kp = kitSlot() ? 'counter' : S.place, on = !!NM[kp] && !isFurniture(), mm = kp === 'wall' ? (winLook() ? winSill() : wallMid()) : Math.round(SURF[kp] * 1000), lim = kp === 'wall' && winLook() ? [0, 2000] : SURF_LIM[kp] || [400, 1200];
    $('surfRow').hidden = !on;
    { const tk = on && kp === 'counter' && kitSlot() !== 'util'; $('toeRows').hidden = !tk; if (tk) for (const [id, v] of [['toeH', toeH()], ['toeIn', toeIn()]]) for (const e of [id, id + 'n']) { if (document.activeElement !== $(e)) $(e).value = Math.round(v * 1000); $(e).disabled = id === 'toeIn' && toeH() < 0.0005; } } // no toe kick: no depth to set
    $('surfReset').hidden = !on && !viewDistOn() && !(GAP_NOW != null && S.place === 'floor'); $('surfReset').disabled = !(S.surf && ((!$('toeRows').hidden && (S.surf.toeH != null || S.surf.toeIn != null)) || (S.place === 'floor' && S.surf.gapD != null) || (kitSlot() && ['counter', 'kitUp', 'kitPrep', 'kitGap', 'kitSide', 'kitStack'].some((k) => S.surf[k] != null)) || (backOk() && S.surf.back) || S.surf[S.place] != null || (viewDistOn() && S.surf.viewD != null) || (S.place === 'wall' && (S.surf.sill != null || !!S.surf.wallX)) || (S.place === 'plinth' && (S.surf.plinthW != null || S.surf.plinthD != null || S.surf.plinthR != null || S.surf.plinthForm != null || S.surf.plinthMat != null))));
    if (on && S.place === 'wall' && winLook()) NM.wall = ['창 아래 높이', 'Sill height'];
    if (on) { $('surfLab').textContent = kitSlot() ? L('조리대 높이', 'Worktop height') : L(...NM[S.place]); for (const id of ['surfIn', 'surfNum']) { $(id).min = lim[0]; $(id).max = lim[1]; if (document.activeElement !== $(id)) $(id).value = mm; } }
    { const ok = backOk(); $('backRow').hidden = !ok; $('backHint').hidden = !ok; if (ok) { const [mn, mx] = backLim(), v = clamp((S.surf && S.surf.back) || 0, mn, mx), hug = mx > 1000; for (const id of ['backD', 'backDn']) { $(id).min = mn; $(id).max = mx; if (document.activeElement !== $(id)) $(id).value = v; } $('backHint').textContent = hug ? L('기대는 자리에서 mm · −는 앞으로(제품이 책상 끝까지, 가슴과 책상 사이가 벌어져요) · +는 뒤로(사람도 함께 물러나 몸을 숙이고 팔을 뻗어요)', 'mm from where they lean · − forward (the product to the edge, a gap at the chest) · + back (the person goes back too, leaning and reaching)') : L('평소 자리(가장자리에서 50mm 안)에서 mm · −는 앞으로(가장자리까지) · +는 뒤로', 'mm from the usual place (50 mm in from the edge) · − forward, to flush with the edge · + back'); } } // set further back on the table
    $('vanityRows').hidden = !(S.place === 'vanity' && !isFurniture()); if (S.place === 'vanity') for (const [id, v] of [['vanD', vanD()], ['vanDn', vanD()], ['vanGap', vanGap()], ['vanGapn', vanGap()], ['vanSink', vanSink()], ['vanSinkn', vanSink()], ['vanTap', vanTap()], ['vanTapn', vanTap()]]) if (document.activeElement !== $(id)) $(id).value = Math.round(v * 1000);
    const pl = S.place === 'plinth' && !isFurniture();
    $('plinthRows').hidden = !pl;
    { const wx = S.place === 'wall' && !isFurniture(); $('wallXRow').hidden = !wx; if (wx) for (const id of ['wallX', 'wallXn']) if (document.activeElement !== $(id)) $(id).value = (S.surf && S.surf.wallX) || 0; }
    { const gp = GAP_NOW != null && S.place === 'floor'; $('wallRow').hidden = S.place !== 'wall' && !viewDistOn() && !gp; $('wallRow').querySelector('label').textContent = viewDistOn() ? (S.look === 'pendant' ? L('펜던트와 거리', 'From the pendant') : L('보는 거리', 'Viewing distance')) : gp ? L('제품과 거리', 'Distance to it') : L('벽과 거리', 'From wall'); for (const id of ['wallD', 'wallDn']) $(id).min = gp ? 0 : 200; if (S.place === 'wall' || viewDistOn() || gp) { const v = Math.round((viewDistOn() ? viewDist() : gp ? GAP_NOW : wallDist()) * 1000); for (const id of ['wallD', 'wallDn']) if (document.activeElement !== $(id)) $(id).value = v; } }
    if (pl) { for (const [id, k, d] of [['plForm', 'plinthForm', 'cube'], ['plMat', 'plinthMat', 'solid']]) for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v === ((S.surf && S.surf[k]) || d))); }
    if (pl) { const ps = plinthSize(); for (const [id, v] of [['plW', ps.w], ['plWn', ps.w], ['plD', ps.d], ['plDn', ps.d], ['plR', ((S.surf && S.surf.plinthR) || 0) / 1000], ['plRn', ((S.surf && S.surf.plinthR) || 0) / 1000]]) if (document.activeElement !== $(id)) $(id).value = Math.round(v * 1000); }
    for (const b of $('placeSeg').children) { const k = b.dataset.place; if (!NM[k]) continue; const c = k === 'wall' ? Math.round((winLook() ? winSill() : wallMid()) / 10) : Math.round(SURF[k] * 100), nm = { plinth: ['단상', 'Plinth'], air: ['공중', 'Midair'], wall: ['벽', 'Wall'], vanity: ['젠다이', 'Vanity'] }[k] || NM[k]; b.dataset.ko = `${nm[0]} ${c}`; b.dataset.en = `${nm[1]} ${c}`; b.textContent = LANG === 'en' ? b.dataset.en : b.dataset.ko; }
  }
  syncKit();
  for (const id of ['rH', 'pH']) $(id).disabled = detKind() === 'office' || (S.source === 'box' && (S.shape === 'glasses' || S.shape === 'sunglasses')); // a gas lift, or eyewear sized by its lenses
  if (rowOn()) {
    const r = S.row || [{ n: 'A', w: S.w, d: S.d, h: S.h }], seg = $('unitSeg');
    seg.replaceChildren(...r.map((u, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.unit = i; b.textContent = `${u.n}${u.top ? '↑' : ''} ${u.w}`; if (u.n === 'A') { const s = document.createElement('span'); s.className = 'fixmark'; s.textContent = '*'; s.setAttribute('aria-hidden', 'true'); b.append(s); b.title = L('A는 뺄 수 없어요', 'A cannot be removed'); } b.setAttribute('aria-pressed', String(i === (S.pick || 0))); return b; }));
    $('unitAddL').disabled = $('unitAddR').disabled = $('unitAddT').disabled = r.length >= unitMax();
    $('unitDel').disabled = r.length < 2 || r[S.pick || 0].n === 'A';
    const prop = rowProp(), pk = r[S.pick || 0], su = sizeUnit();
    $('unitLbl').textContent = prop ? L('여러 개 놓기', 'Several together') : L('유닛 이어 붙이기', 'Units side by side');
    $('unitSub').textContent = prop ? L('최대 3개 · A가 메인', 'up to 3 · A is main') : L(`최대 ${unitMax()}개 · 1mm 간격 · 크기는 고른 유닛 것`, `up to ${unitMax()}, 1 mm apart · the size is the picked unit's`);
    { const s = document.createElement('span'); s.className = 'fixnote'; s.innerHTML = `<b>*</b>${L('A는 뺄 수 없어요', 'A stays')}`; $('unitSub').append(' · ', s); } // the orange star on A, said once
    $('unitDel').textContent = prop ? L('고른 것 빼기', 'Remove picked') : L('고른 유닛 빼기', 'Remove picked');
    $('gapRow').hidden = !su || stacked() || !!su.top; // stacked boxes (or one set on top) have no gap
    $('unitAddT').hidden = !isProp() && !(storeRowOn() && S.look === 'livingbox');
    if (su && !su.top && !stacked()) { const m = rowMain(), side = r.filter((u, i) => i === m || !u.top), j = side.indexOf(su), mj = side.indexOf(r[m]), nb = side[j < mj ? j + 1 : j - 1]; $('gapLbl').textContent = L(`${su.n}↔${nb.n} 간격`, `${su.n}–${nb.n} gap`); for (const id of ['gapIn', 'gapNum']) if (document.activeElement !== $(id)) $(id).value = su.gap ?? ROW_GAP; }
    $('unitHint').textContent = stacked() ? L(`쌓은 높이 ${stackY().total}mm · A가 맨 아래, 추가한 박스는 위로 쌓여요. ${su ? `지금 W·D·H는 ${su.n} 것이에요.` : 'B나 C를 누르면 W·D·H로 그 크기를 바꿔요.'}`, `${stackY().total} mm stacked · A at the bottom, the others piled on top. ${su ? `W·D·H now show ${su.n}.` : 'Pick B or C to size it.'}`) : prop
      ? L(`전체 폭 ${rowSpan().total}mm · A는 제자리에 있고 사람도 A를 써요. ${su ? `지금 W·D·H와 간격은 ${su.n} 것이에요.` : 'B나 C를 누르면 W·D·H로 그 크기를, 간격으로 옆과의 사이를 바꿔요.'} 앞면은 나란히 맞춰요.`, `Overall width ${rowSpan().total} mm · A stays put and the person uses it. ${su ? `W, D, H and the gap now set ${su.n}.` : 'Tap B or C to set its size with W, D, H and its gap to the next one.'} Fronts line up.`)
      : r.some((u) => u.top) ? L(`전체 폭 ${rowSpan().total}mm · 쌓은 높이 ${unitTop()}mm · 위에 쌓은 것(↑)은 눌러서 뺄 수 있어요. 사람은 ${r[rowMain()].n}를 써요.`, `Overall ${rowSpan().total} mm wide · ${unitTop()} mm stacked · tap one on top (↑) to remove it. The person uses ${r[rowMain()].n}.`)
      : L(`전체 폭 ${rowSpan().total}mm · 사람은 ${pk.n} 유닛을 써요. 유닛을 누르면 그 앞으로 가고, W·D·H로 그 유닛 크기를 바꿔요. 앞면은 나란히 맞춰요.`, `Overall width ${rowSpan().total} mm · the person uses unit ${pk.n}. Tap a unit to go to it; W, D and H change its size. Fronts line up.`);
  }
  segSet('liftSeg', 'lift', S.lift);
  const disp = S.action === 'dispense';
  const fx = typeof fixedCtrl === 'function' && fixedCtrl(); // buttons fixed where the model has them: no Front / Top, no height
  $('ctrlHRow').hidden = fx; $('faceSeg').hidden = fx;
  $('cLbl').textContent = disp ? L('출수구 높이 (제품 밑면에서)', 'Outlet height (from the base)') : topCtrl() ? L('조작부 위치 (윗면 앞 모서리에서 안쪽으로)', 'Control position (back from the top front edge)') : L('조작부 높이 (제품 밑면에서)', 'Control height (from the base)');
  $('ctrlHint').hidden = !disp && !fx;
  $('ctrlHint').textContent = fx ? L('이 제품의 버튼은 실제 제품과 같은 자리에 있어요. 손가락도 그 버튼을 눌러요.', 'This product\'s buttons sit where the real one has them, and the finger presses that button.') : coffeeLook() && S.face === 'front' ? L('컵은 받침에 두고 앞면 버튼을 눌러요. 높이는 버튼 위치예요.', 'The cup sits on the drip tray and you press the buttons on the front, at the height set.') : S.face === 'top' ? L('컵은 받침에 두고 윗면 버튼을 눌러요 (커피머신처럼).', 'The cup sits on the drip tray and you press the top button, like a coffee machine.') : L('컵을 손에 들고 출수구 아래에서 받아요 (정수기처럼).', 'You hold the cup under the outlet, like a water purifier.');
  if (topCtrl()) { const D = dims().D; $('cIn').max = Math.round((D / S.scale) * 1000); $('cIn').value = Math.round((topCtrlZ(D) / S.scale) * 1000); }
  else { $('cIn').max = Math.round(isModel ? S.model.h : S.h); $('cIn').value = S.ctrl; }
  $('cOut').textContent = topCtrl() ? `${Math.round((topCtrlZ(dims().D) / S.scale) * 1000)}${uSp()}mm` : `${mmi(ctrlM())}${uSp()}mm`;
  { const cmp = S.mode === 'compare', off = heldKind() || (carried() && !(S.source === 'box' && S.look === 'parcel')) || (lookOnly() && !lookAtIt() && !(S.source === 'box' && S.look === 'parcel')); for (const [id, on, ko, en] of [['btnMode', !cmp, '사용하기', 'In use'], ['btnCmp', cmp, '나란히', 'Compare']]) { const b = $(id); icoBtn(b, id === 'btnMode' ? 'inuse' : 'compare', ko, en); b.setAttribute('aria-pressed', String(on)); b.disabled = off; } } // in use or side by side: two buttons, the one picked dark; a ring, a sheet, a phone laid on the desk or a mug set down is only looked at
  $('modelOpts').hidden = !isModel; $('backToBox').hidden = !isModel;
  syncPlay();
  $('btnPlay').disabled = !anim.played && !holder.userData.toiletLid && !holder.userData.canopy && !holder.userData.buzz && (handKind() === 'clutch' || (S.source === 'box' && ['snowman', 'teddy', 'vitrine', 'hifi', 'sbar', 'softbox', 'armlamp'].includes(S.look)) || (lookAtIt() && !grabbable() && !(holder.userData.door && holder.userData.door.auto) && !(S.plan && (S.plan.kind === 'pot2' || (S.plan.kind === 'bar' && S.source === 'box' && (S.look === 'pan' || S.look === 'kettle'))))) || (S.mode === 'compare' && S.place !== 'hand') || (A.chair === 'product' && !officeDesk()) || (S.source === 'box' && S.look === 'ladder' && A.seated) /* a ladder from a wheelchair: nothing to do */ || S.place === 'head' || S.place === 'back');
  const fpBtn = $('views').querySelector('[data-view="first"]'); // worn things can't be seen from your own eyes
  fpBtn.disabled = S.place === 'head' || S.place === 'back';
  fpBtn.title = S.place === 'head' ? L('머리에 쓰는 제품은 1인칭으로 볼 수 없어요', "Worn on the head, so there's nothing to see from the eyes") : '';
  if ((S.place === 'head' || S.place === 'back') && S.view === 'first') setView('third');
  syncGhostBtn(); syncSupportBtn(); syncBodyVis();
  segSet('postureSeg', 'posture', A.seated ? 'sit' : 'stand');
  { const v = S.step || 0, f = $('stepField'); f.hidden = A.chair === 'wheel' || ladderOn(); $('stepIn').value = v; $('stepOut').textContent = v ? `${v} mm` : L('없음', 'None'); for (const b of $('stepTicks').children) b.setAttribute('aria-pressed', String(+b.dataset.step === v)); }
  const st = furn(), noSit = st === 'sink' || st === 'drawer' || st === 'wardrobe';
  for (const b of $('postureSeg').children) b.disabled = !!p.seated || A.chair === 'product' || (noSit && b.dataset.posture === 'sit') || (atDesk() && b.dataset.posture === 'stand');
  { const own = typeof HUG !== 'undefined' && HUG ? Math.round(HUG.auto) : A.seated ? 0 : PERSONAS[S.persona].stoop || 0, mx = 60, v = Math.min(S.stoop ?? own, mx); /* hugging: the default is the lean that rests the chin on the frame */ $('stoopIn').max = mx; $('stoopIn').value = v; $('stoopOut').textContent = `${v}°`; $('stoopReset').disabled = v === own; const b = S.bow || 0; $('bowIn').value = b; $('bowOut').textContent = `${b}°`; $('bowReset').disabled = !b; } // the back's bend (an older person's own when standing) and the head's
  const prop = A.chair === 'prop', pr = prop ? PROPS[A.prop] : null;
  $('seatField').hidden = !prop;
  if (prop) {
    $('seatLbl').textContent = L(`${pr.ko} 높이`, `${pr.en[0].toUpperCase()}${pr.en.slice(1)} height`);
    segSet('seatSeg', 'seat', S.seatMode);
    $('seatIn').value = mmi(A.seatTop);
    $('seatIn').disabled = S.seatMode === 'fit';
    $('seatOut').textContent = `${mmi(A.seatTop)}${uSp()}mm`;
    $('seatReset').disabled = S.seatMode === 'fixed' && S.seatH === pr.h;
    $('seatHint').textContent = S.seatMode === 'fit'
      ? (A.prop === 'stool' ? L('바 의자를 이 사람 팔꿈치가 상판 바로 아래 오도록 맞췄어요. 사람을 바꾸면 같이 바뀌어요.', 'The stool is set so this person\'s elbows sit just under the bar top. It changes with the person.') : L('발이 바닥에 닿도록 사람에 맞췄어요. 사람을 바꾸면 의자도 바뀌어요.', 'Set so the feet reach the floor. It changes with the person.'))
      : L('높이를 고정했어요. 사람을 바꿔도 의자는 그대로예요.', 'Height is fixed: change the person and the seat stays put.');
  }
  $('hReset').disabled = Math.abs(S.height - p.h) < 0.05; $('personReset').disabled = personIsDefault();
  $('wReset').disabled = Math.abs(S.bmi - p.bmi) < 0.05;
  $('sReset').disabled = S.scale === 1;
  $('cReset').disabled = topCtrl() ? S.ctrlTop == null : S.ctrl === ctrlDefault();
  syncHist();
  syncLens();
}
const ctrlDefault = () => (S.preset ? PRESETS[S.preset].ctrl : Math.round((S.source === 'model' && S.model ? S.model.h : S.h) * 0.6));

/* ---------- floating suggestion ---------- */
let toastItem = null, aiQueue = [];
const dismissed = new Set();
/* the tips: a short manual, one step at a time ("다음" steps on, the last starts over); the checks live in their own tab */
const MANUAL = [
  ['제품 탭에서 예시 제품을 고르거나 \'내 모델 넣기\'로 파일을 올려요. 마우스를 올리면 미리 보여요.', 'In Product, pick an example (point at one to preview it) or add your own model file.'],
  ['치수 탭에서 크기·놓는 곳·재질·색을 다듬어요. 제품을 고르면 바로 넘어가요.', 'In Dimensions, fine-tune the size, where it stands, its material and color. Picking a product takes you there.'],
  ['사람 탭에서 누구인지(성인·어린이·휠체어 등)와 키·몸무게를 바꿔 같은 제품을 비교해요.', 'In Person, change who it is (adult, child, wheelchair…) and their height and weight to compare on the same product.'],
  ['▶ 동작 보기를 누르면 사람이 쥐거나 눌러 보며 크기를 확인해요.', 'Press ▶ Play: the person holds or presses it, so you can judge the size.'],
  ['위의 시점 버튼으로 3인칭·1인칭·정면·측면·평면을 오가요. 화각 숫자를 누르면 렌즈가 바뀌어요.', 'The view buttons switch between 3rd person, eye view, front, side and top. Tap the lens number to change it.'],
  ['실제 사이즈를 누르면 화면에 실제 크기로 보여요. 처음엔 톱니 버튼에서 자로 화면을 맞춰요.', 'Actual Size shows it at its real size on screen. The first time, match the screen with a ruler under the gear.'],
  ['삼각자 버튼을 켜고 정면·측면·평면에서 두 점을 찍으면 길이를 재요.', 'Turn on the set square and tap two points in a front, side or top view to measure.'],
  ['확인 탭에서 손·높이·자세가 맞는지 자동으로 알려줘요.', 'The Checks tab tells you whether the hand, heights and posture work.'],
  ['다 됐으면 이미지 저장이나 모델 파일 내보내기(3DM·OBJ·STL)로 가져가요.', 'When it is right, save an image or export the model (3DM, OBJ, STL).'],
];
let manIdx = 0;
const manualItem = () => ({
  key: 'man', level: 'info', apply: () => { manIdx = (manIdx + 1) % MANUAL.length; dismissed.delete('man'); },
  get src() { return L(`사용법 ${manIdx + 1}/${MANUAL.length}`, `How to ${manIdx + 1}/${MANUAL.length}`); },
  get text() { return L(...MANUAL[manIdx]); },
  get label() { return manIdx === MANUAL.length - 1 ? L('처음부터', 'Start over') : L('다음', 'Next'); },
});
function showToast(it) {
  toastItem = it;
  if (it.src && it.src.startsWith('AI')) setLv($('toastLv'), it.level, L('제안', 'Idea'), 'idea'); else setLv($('toastLv'), it.level);
  $('toastSrc').textContent = it.src || L('자동 확인', 'Auto check');
  $('toastText').textContent = it.text;
  $('toastApply').hidden = !it.apply;
  $('toastApply').textContent = it.label || L('적용', 'Apply');
  $('toast').hidden = false;
  overlayInsets();
}
/* tips: tucked away on a first visit (no dot for the manual); × only tucks them away; the 팁 button brings them back (a dot on it when one is waiting) */
let tipsOff = (() => { try { return localStorage.getItem('human-scale-tips-off') !== '0'; } catch { return false; } })();
function setTipsOff(v) { tipsOff = v; try { localStorage.setItem('human-scale-tips-off', v ? '1' : '0'); } catch {} updateToast(); }
function updateToast() {
  const ud = typeof udCard === 'function' ? udCard() : null; if (ud) return showToast(ud); // one of the example scenes just opened
  const it = aiQueue.length ? aiQueue[0] : manualItem(); // AI ideas when asked for; otherwise the manual
  const b = $('btnTip'); icoBtn(b, 'tip', tipsOff ? '팁 보기' : '팁 숨기기', tipsOff ? 'Show tips' : 'Hide tips'); b.setAttribute('aria-pressed', String(!tipsOff)); b.toggleAttribute('data-new', tipsOff && aiQueue.length > 0); // a dot only for a fresh AI idea, not for the manual that is always there
  b.title = tipsOff ? L('팁 보기', 'Show tips') : L('팁 숨기기', 'Hide tips');
  if (it && !tipsOff) return showToast(it);
  toastItem = null;
  $('toast').hidden = true;
}
$('toastApply').addEventListener('click', () => {
  const it = toastItem;
  if (!it || !it.apply) return;
  if (it.key === 'ud') return it.apply();
  dismissed.add(it.key);
  if (aiQueue[0] === it) aiQueue.shift();
  it.apply();
  if (it.key === 'man') return updateToast(); // the manual only turns its page
  refresh({ rebuild: true, refit: !!it.refit });
});
$('toastClose').addEventListener('click', () => { if (typeof udCard === 'function' && udCard()) { udClose(); return updateToast(); } setTipsOff(true); }); // tucked away, not thrown away
$('btnTip').addEventListener('click', () => setTipsOff(!tipsOff));

/* ---------- views ---------- */
const isOrtho = () => S.view === 'front' || S.view === 'side' || S.view === 'top' || S.view === 'bird'; // ('bird': 3rd person pressed again, now an isometric view)
const isTrueScale = () => S.view === 'front' || S.view === 'side' || S.view === 'top'; // true-scale views: the ruler, the scale bar, 1:1 and the ground line (not the isometric, which foreshortens)
function sceneBox() {
  const b = new THREE.Box3();
  b.expandByObject(human); b.expandByObject(holder);
  if (surface.children.length) b.expandByObject(surface);
  return b;
}
/* space the floating controls cover at the top and bottom of the stage */
function overlayInsets() { // the room the buttons over the 3D view take, top and bottom: the scene is framed in the band between them
  const sr = stage.getBoundingClientRect(), h = sr.height || 1;
  const vis = (e) => { if (!e || e.hidden || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.width && r.height && r.bottom > sr.top && r.top < sr.bottom ? r : null; }; // only what is shown, over the view
  const hi = [vis($('views'))].filter(Boolean), /* the corner buttons stay out: the scene is centred between them, and the tags keep off them */ lo = [vis($('pill')), vis($('btnPlay')), vis(stage.querySelector(':scope > .scalebar')), vis($('viewReset'))].filter(Boolean);
  const top = hi.length ? Math.max(...hi.map((r) => r.bottom)) - sr.top : 0, hudTop = lo.length ? Math.min(...lo.map((r) => r.top)) : sr.bottom - 26;
  return { h, top: clamp(top + 8 + (S.guides ? 24 : 0) /* room for the height tag over the head */, 0, h * 0.42), bot: clamp(sr.bottom - hudTop + 8, 0, h * 0.42) };
}
/* the way the camera looks in from, for the 3D views: the third-person one sets the angle the isometric takes too */
let PBV = -0.75; let VIEW0 = null; // the first visit's product: seen from the side, turned 100° off the usual third-person line: from beside and behind, the door and the person both in sight (from behind the wheelchair, its back hid the person and the microwave's door)
function viewDir(v) {
  if (v === 'third' && typeof carKind === 'function' && carKind()) return carDir(); // into the car through its open door
  if (v === 'third' && VIEW0 && S.pkey === VIEW0.k && S.persona === 'wheel' && !VIEW0.in) { VIEW0.in = true; const t = viewDir(v); VIEW0.in = false; return t.applyAxisAngle(new V3(0, 1, 0), VIEW0.a); } // kept for that pairing, so a later refit frames it the same
  return v === 'bird' ? new V3(0.42, 1.9, S.place === 'back' && kind() === 'pack' ? -0.75 : 0.75) : S.place === 'back' && kind() === 'bag' ? new V3(-0.95, 0.15, 0.5) /* a bag on the right shoulder: from that side */ : S.place === 'back' ? new V3(0.75, 0.15, -1) /* a backpack: from behind */ : laidFlat() && S.place === 'plinth' ? new V3(0.9, 0.75, 0.75) /* a sheet or a ring lying on the plinth: from above enough to see it */ : S.place === 'head' ? new V3(1, 0.12, 0.55) : S.source === 'box' && (S.look === 'mpodium' || S.look === 'stage') ? new V3(0.7, 0.32, -1) /* a podium: from the crowd's side, where its numbers face, the person standing on it not hiding them */ : S.mode === 'use' && S.source === 'box' && S.look === 'pbank' && S.place === 'hand' ? new V3(PBV, 1.0, -0.8).applyQuaternion(human.quaternion) /* a power bank in hand: close over the shoulder from behind, the phone and the pack in the hands in view */ : carried() ? new V3(0.6, 0.12, 1) : furn() === 'bike' ? new V3(-1, 0.18, 0.12) /* a bicycle: from its right side, the drive side */ : atDesk() ? new V3(0.85, 0.42, 0.85) : S.mode === 'use' && S.place === 'plinth' && S.A.chair !== 'product' ? new V3(-0.9, 0.2, 1).applyQuaternion(human.quaternion) /* on the plinth: from in front and to one side, the plinth and the product nearer than the person, the depth easy to read */ : furn() === 'office' ? new V3(0.8, 0.5, -1).applyQuaternion(human.quaternion) /* an office chair: from behind the sitter's right shoulder, the chair's back and arm near, the desk and screen beyond */ : S.source === 'box' && (S.look === 'overbed' || S.look === 'bedtable') ? new V3(0.75, 0.62, 1).applyQuaternion(human.quaternion) /* a table over the bed: from the foot end and the person's left, up high, the person sitting up behind the top, all of it in view */ : S.mode === 'use' && S.source === 'box' && S.look === 'ordertab' && S.place === 'table' ? new V3(-0.2, 0.32, 1) /* a table-order tablet: over the diner's shoulder, the menu face-on */ : S.mode === 'use' ? new V3(1, 0.14, S.A.chair === 'product' ? 0.9 : 0.62) /* from the side and well round to the front: the product's face shows, the person beside it */ : new V3(0.3, 0.08, 1);
}
const isoDir = () => { const t = viewDir('third'); return new V3(t.x, 0, t.z).normalize().multiplyScalar(Math.sqrt(2 / 3)).setY(Math.sqrt(1 / 3)); }; // from where the third-person view looks, at the isometric's own height (35°)
/* what the view frames; a refit only when it changed a lot once the person has turned or zoomed the view themselves */
const fitBox = () => typeof carKind === 'function' && carKind() && S.view === 'third' ? carBox() : S.view === 'third' && S.place === 'hand' ? handBox() : S.place === 'head' && S.view !== 'bird' ? new THREE.Box3().expandByObject(R.head).expandByObject(holder).expandByScalar(0.08) /* worn on the head: the head fills the view */ : sceneBox();
let camMoved = false, lastFit = null;
for (const c of [controlsP, controlsO]) c.addEventListener('start', () => (camMoved = true));
function softFit() { // a slider or a detail dragged: keep the person's own zoom and angle unless the framing is now clearly off
  if (!camMoved || !lastFit || lastFit.view !== S.view) return true;
  const b = fitBox(), c = b.getCenter(new V3()), s = b.getSize(new V3()), m0 = Math.max(lastFit.s.x, lastFit.s.y, lastFit.s.z, 1e-3), m1 = Math.max(s.x, s.y, s.z, 1e-3);
  return m1 / m0 > 1.35 || m0 / m1 > 1.35 || c.distanceTo(lastFit.c) > 0.3 * Math.max(m0, m1);
}
function fitView() {
  queueGhostCheck();
  for (const C of [controlsO, controlsP]) { const dmp = C.enableDamping; C.enableDamping = false; C.update(); C.enableDamping = dmp; } // spend what is left of a turn still easing out, before the angle is read and the camera set afresh
  const C0 = isOrtho() ? controlsO : controlsP, turnable = S.view === 'third' || S.view === 'bird';
  const keep = camMoved && lastFit && lastFit.view === S.view && turnable && cam === C0.object ? cam.position.clone().sub(C0.target).normalize() : null; // the angle the person turned to: kept when the scene changes; only the framing is fitted afresh
  const box3 = fitBox(), c = box3.getCenter(new V3()), s = box3.getSize(new V3()); const R = Math.max(10, s.length()); orthoCam.far = Math.max(60, 3 * R); orthoCam.updateProjectionMatrix(); // a court or a goal: the camera stands back past it, so none of it is cut off camMoved = !!keep; lastFit = { c: c.clone(), s: s.clone(), view: S.view };
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1, aspect = w / h;
  const ins = overlayInsets();
  const f = clamp((ins.h - ins.top - ins.bot) / ins.h, 0.45, 1); // share of the height left free
  const off = (ins.top - ins.bot) / 2 / ins.h; // push the scene down by this share of the height
  if (isOrtho()) {
    cam = orthoCam; controlsP.enabled = false; controlsO.enabled = !meas.on;
    let ww, hh, up = new V3(0, 1, 0);
    if (S.view === 'front') { ww = s.x; hh = s.y; }
    else if (S.view === 'side') { ww = s.z; hh = s.y; }
    else if (S.view === 'top') { ww = s.x; hh = s.z; up = new V3(0, 0, -1); }
    else { /* isometric: from where the third-person view looks, all three axes foreshortened alike, sized to what the box spans on screen */
      const d = keep || isoDir(); orthoCam.up.set(0, 1, 0); orthoCam.position.copy(c).addScaledVector(d, R); orthoCam.lookAt(c); orthoCam.updateMatrixWorld(true); // from where the third-person view looks, at the isometric's own height (35°)
      const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9); for (let i = 0; i < 8; i++) { const q = new V3(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).applyMatrix4(orthoCam.matrixWorldInverse); lo.min(q); hi.max(q); }
      ww = hi.x - lo.x; hh = hi.y - lo.y; up = new V3(0, 1, 0).sub(d.clone().multiplyScalar(d.y)).normalize(); }
    const flat = S.view === 'front' || S.view === 'side', half = Math.max(hh / (2 * f), ww / (2 * aspect)) * (flat ? 1.04 : 1.12) + (flat ? 0.015 : 0.03); // the flat views: the person as big as the room between the buttons allows
    const cc = c.clone().addScaledVector(up, off * 2 * half);
    const back = (S.place === 'back' && kind() === 'pack') !== !!S.viewFlip, pos = S.view === 'front' ? new V3(cc.x, cc.y, back ? box3.min.z - R / 2 : box3.max.z + R / 2) /* worn on the back: its own front, from behind; or turned round to the back */ : S.view === 'side' ? new V3(S.viewFlip ? box3.min.x - R / 2 : box3.max.x + R / 2, cc.y, cc.z) : S.view === 'bird' ? cc.clone().addScaledVector(keep || isoDir(), R) : new V3(cc.x, S.viewFlip ? box3.min.y - R / 2 : box3.max.y + R / 2, cc.z); /* isometric; from above, or from underneath */
    Object.assign(orthoCam, { left: -half * aspect, right: half * aspect, top: half, bottom: -half, zoom: 1 });
    orthoCam.up.copy(S.view === 'bird' ? new V3(0, 1, 0) : up); orthoCam.position.copy(pos); orthoCam.lookAt(cc); // the isometric turns about the vertical: the world's up keeps it level as it turns
    orthoCam.updateProjectionMatrix();
    controlsO.maxPolarAngle = S.view === 'bird' ? deg(89) : Math.PI; // the flat views dead level: an 89° cap tipped the side view a degree down, showing the tops of things
    ONE.zoom = null; controlsO.target.copy(cc); controlsO.update(); // (not taken for the wheel leaving 1:1)
    { const spin = S.view === 'bird'; // the isometric turns like the 3rd-person view (still a parallel view, so no longer strictly isometric once turned); the flat views only pan
      controlsO.enableRotate = spin;
      controlsO.mouseButtons.LEFT = spin ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; controlsO.mouseButtons.RIGHT = THREE.MOUSE.PAN;
      controlsO.touches.ONE = spin ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN; controlsO.touches.TWO = THREE.TOUCH.DOLLY_PAN; }
    applyOne();
  } else {
    cam = perspCam; controlsO.enabled = false; controlsP.enabled = S.view !== 'first';
    perspCam.fov = lensFov(S.view === 'first' ? S.lensFP : S.lens); // 1-person starts wide, close to what eyes take in
    perspCam.aspect = aspect; perspCam.far = Math.max(80, 4 * R); controlsP.maxDistance = Math.max(20, 2 * R); perspCam.updateProjectionMatrix();
    if (S.view === 'first') return;
    // 3인칭 looks from the side at eye level
    const dir = keep ? keep.clone() : viewDir(S.view);
    if (!keep && S.view === 'third' && S.place === 'hand' && (['screen', 'paper', 'card', 'brochure', 'book', 'photocard', 'photo', 'clip'].includes(imgSlot()) || (S.source === 'box' && S.look === 'cushion')) && S.shape !== 'laptop' && !(S.source === 'box' && S.look === 'pbank')) { // a screen or a printed sheet in the hand: turned to show its face, from over the shoulder
      product.updateMatrixWorld(true); const q = product.getWorldQuaternion(new THREE.Quaternion()), fn = new V3(0, 0, 1).applyQuaternion(q), side = new V3(1, 0, 0).applyQuaternion(human.quaternion);
      if (fn.lengthSq() > 0.5) { dir.copy(fn).addScaledVector(side, 0.45).addScaledVector(UP, 0.2); } // from beside the head, away from the holding arm: the face seen past the ear
    }
    dir.normalize();
    const tv = Math.tan(deg(perspCam.fov) / 2);
    const vEff = 2 * Math.atan(f * tv), hf = 2 * Math.atan(tv * aspect);
    let dist = (s.length() * 0.5 * 0.95) / Math.sin(Math.min(vEff, hf) / 2);
    const upS = UP.clone().addScaledVector(dir, -dir.y).normalize(); // screen-up for this direction
    if (R > 12 || window.matchMedia('(max-width: 860px)').matches) { // (a plane or a train too: seen from as near as it all fits, or the person beside it is lost)
      // the phone's short view: fit the box's own corners, not the sphere round it, so the person and the plinth fill it
      const corners = []; for (let i = 0; i < 8; i++) corners.push(new V3(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z));
      for (let it = 0; it < 3; it++) {
        perspCam.position.copy(c).addScaledVector(dir, dist); perspCam.up.set(0, 1, 0); perspCam.lookAt(c); perspCam.updateMatrixWorld(true);
        let mx = 0, my = 0; for (const p of corners) { const q = p.clone().applyMatrix4(perspCam.matrixWorldInverse), z = Math.max(-q.z, 1e-3); mx = Math.max(mx, Math.abs(q.x) / z); my = Math.max(my, Math.abs(q.y) / z); }
        dist *= Math.max(my / (tv * f * 0.94), mx / (tv * aspect * 0.8));
      }
    }
    const tgt = c.clone().addScaledVector(upS, off * 2 * dist * tv);
    perspCam.up.set(0, 1, 0);
    perspCam.position.copy(tgt).addScaledVector(dir, dist);
    controlsP.target.copy(tgt); controlsP.update();
  }
}
function handBox() {
  return new THREE.Box3().expandByObject(holder).expandByObject(hands[0].g).expandByScalar(0.06); // close-up on the hand and what it holds
}
const fpLook = { yaw: 0, pitch: 0, drag: null };
const meas = { on: false, a: null, b: null, pts: [], down: null, box: null, unit: 'mm' }; // the ruler (정면·측면·평면), read in mm unless switched to cm
const mLen = (m) => (meas.unit === 'cm' ? `${cm1(m)} cm` : `${Math.round(m * 1000)} mm`);
/* the ruler: a dragged box shows its two sides, two clicks show a distance, all in the view's own plane */
function drawMeasure() {
  const svg = $('measureSvg'), tag = $('measureTag'), w = stage.clientWidth, h = stage.clientHeight;
  const scr = (p) => { const q = p.clone().project(cam); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; };
  const [u, v] = S.view === 'front' ? ['x', 'y'] : S.view === 'side' ? ['z', 'y'] : ['x', 'z'], nm = { x: L('가로', 'W'), y: L('높이', 'H'), z: L('깊이', 'D') };
  let html = '', txt = '', at = null;
  meas.box = null;
  if (meas.on && isTrueScale() && meas.a && meas.b) {
    const [x0, y0] = scr(meas.a), [x1, y1] = scr(meas.b), du = Math.abs(meas.b[u] - meas.a[u]), dv = Math.abs(meas.b[v] - meas.a[v]);
    html = `<rect x="${Math.min(x0, x1)}" y="${Math.min(y0, y1)}" width="${Math.abs(x1 - x0)}" height="${Math.abs(y1 - y0)}"/>`;
    txt = `${nm[u]} ${mLen(du)} × ${nm[v]} ${mLen(dv)}`; at = [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]; meas.box = { [u]: du, [v]: dv };
  } else if (meas.on && isTrueScale() && meas.pts.length) {
    const p = meas.pts.map(scr);
    html = p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/>`).join('');
    if (p.length === 2) {
      html += `<line x1="${p[0][0]}" y1="${p[0][1]}" x2="${p[1][0]}" y2="${p[1][1]}"/>`;
      const dd = Math.hypot(meas.pts[1][u] - meas.pts[0][u], meas.pts[1][v] - meas.pts[0][v]);
      txt = L(`거리 ${mLen(dd)}`, `Distance ${mLen(dd)}`);
      at = [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1])];
    }
  }
  svg.innerHTML = html;
  tag.hidden = !txt;
  if (txt) { $('measureTxt').textContent = txt; $('measureUnit').textContent = meas.unit === 'cm' ? 'cm' : 'mm'; $('measureApply').hidden = !meas.box || S.source !== 'box';
    const tw = tag.offsetWidth, th = tag.offsetHeight, [l, t, r, b] = at, g = 10, sr = stage.getBoundingClientRect();
    const ui = [...stage.querySelectorAll('.zoom, .rcol, .views, .lens')].filter((e) => e.offsetParent).map((e) => { const q = e.getBoundingClientRect(); return [q.left - sr.left, q.top - sr.top, q.right - sr.left, q.bottom - sr.top]; }); // the buttons on the stage
    const ov = (x, y, [a0, b0, a1, b1]) => Math.max(0, Math.min(x + tw, a1) - Math.max(x, a0)) * Math.max(0, Math.min(y + th, b1) - Math.max(y, b0));
    const over = (x, y) => ov(x, y, at) * 4 + ui.reduce((m, q) => m + ov(x, y, q), 0); // the box it measures above all, then the buttons
    const fits = (x, y) => x >= 6 && y >= 6 && x + tw <= w - 6 && y + th <= h - 6 && over(x, y) === 0;
    const cx = clamp(l, 6, Math.max(6, w - tw - 6)), xs = [cx, r - tw, (l + r - tw) / 2, 6], cands = [[r + g, t], [l - g - tw, t], ...xs.map((x) => [x, t - g - th]), ...xs.map((x) => [x, b + g]), [r + g, b - th], [l - g - tw, b - th]]; // beside it, then above, then below: never on it
    let best = cands.find(([x, y]) => fits(x, y));
    if (!best) best = cands.map(([x, y]) => [clamp(x, 6, Math.max(6, w - tw - 6)), clamp(y, 6, Math.max(6, h - th - 6))]).sort((p, q) => over(...p) - over(...q))[0]; // no room clear of it: where it covers least
    tag.style.transform = `translate(${best[0].toFixed(0)}px, ${best[1].toFixed(0)}px)`; }
}
/* 1-person view: only your own forearms and hands, seen from the eyes; sitting on a seat being checked, your legs too (your lap, knees and feet) */
function syncBodyVis() {
  const fp = S.view === 'first', lap = fp && S.A && S.A.chair === 'product';
  surface.visible = !(S.view === 'top' && S.viewFlip); // from underneath: what it stands on lifted away, so its base shows
  for (const m of [torso, R.head, R.neck, chair, ...R.arms.flatMap((a) => [a.up, a.sh, a.el]), ...R.legs.map((l) => l.hip)]) m.visible = !fp; // from the eyes: forearms and hands
  for (const m of R.legs.flatMap((l) => [l.up, l.lo, l.kn, l.an, l.foot])) m.visible = !fp || lap;
}
const frontUse = () => S.view === 'front' && S.mode === 'use' && !carried();
/* the person: shown, see-through or hidden — the viewer's pick, else hidden for a product floating in midair, see-through in the front view in use */
const personVis = () => (typeof petOn === 'function' && petOn() ? 'off' : null) || S.pv || (S.place === 'air' && !S.supOff ? 'off' : (frontUse() && S.ghost) || S.autoGhost ? 'ghost' : 'on');
/* the stage buttons are icons: their names show on hover and are read out */
const COL_SW = ['', '#ffffff', '#bdbdbd', '#555555', '#111111', '#c62828', '#fdd835', '#2e7d32', '#1e88e5', '#7e57c2']; // nine: the orange default, white, grey, dark grey, black, then red, yellow, green, blue
const COL_HIST = { list: [null], i: 0 }; // the colors picked, to step back and forth through
const ICO = {
  tip: '<path d="M9.5 17.5h5M10.5 20.5h3M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.7.5 1 1.2 1 2.1h4.6c0-.9.3-1.6 1-2.1A5.5 5.5 0 0 0 12 3.5z"/>',
  person: '<circle cx="12" cy="6.5" r="3"/><path d="M6.5 20v-3.5a5.5 5.5 0 0 1 11 0V20"/>',
  ghost: '<circle cx="12" cy="6.5" r="3" stroke-dasharray="2.2 2"/><path d="M6.5 20v-3.5a5.5 5.5 0 0 1 11 0V20" stroke-dasharray="2.2 2"/>',
  noperson: '<circle cx="12" cy="6.5" r="3"/><path d="M6.5 20v-3.5a5.5 5.5 0 0 1 11 0V20"/><path d="M4 4l16 16"/>',
  support: '<rect x="9" y="4.5" width="6" height="5" rx="0.6"/><rect x="5" y="11.5" width="14" height="8.5" rx="0.8"/>',
  halfsupport: '<rect x="9" y="4.5" width="6" height="5" rx="0.6" stroke-dasharray="2.2 2"/><rect x="5" y="11.5" width="14" height="8.5" rx="0.8"/>',
  nosupport: '<rect x="9" y="4.5" width="6" height="5" rx="0.6"/><rect x="5" y="11.5" width="14" height="8.5" rx="0.8" stroke-dasharray="2.2 2"/><path d="M4 4l16 16"/>',
  render: '<circle cx="12" cy="12" r="7.5"/><path d="M18.5 8.2A7.5 7.5 0 0 1 8.2 18.5A10.5 10.5 0 0 1 18.5 8.2z" fill="currentColor" stroke="none" opacity="0.45"/><path d="M4.5 12a7.5 2.6 0 0 0 15 0M12 4.5a2.6 7.5 0 0 0 0 15" stroke-width="1.1"/>',
  inuse: '<circle cx="8.5" cy="4.5" r="2.2"/><path d="M8.5 7.5v7M5 21l3.5-6.5L12 21M8.5 10l5 2.5"/><rect x="13.5" y="10" width="6" height="6" rx="0.8"/>',
  compare: '<circle cx="4" cy="4.5" r="2.2"/><path d="M4 7.5v7M1 21l3-6.5 3 6.5M1 10.5l3-1 3 1"/><rect x="16" y="13" width="6.5" height="8" rx="0.8"/><path d="M11.5 3v18" stroke-dasharray="1.6 2.2"/>',
  pen: '<path d="M4.5 19.5l3.8-.9L19 7.9a2 2 0 0 0-2.9-2.9L5.4 15.7z"/><path d="M14.6 6.5l2.9 2.9"/>',
  dims: '<path d="M12 2.5l5.5 3.2v6.4L12 15.3l-5.5-3.2V5.7z"/><path d="M6.5 5.7L12 8.9l5.5-3.2M12 8.9v6.4"/><path d="M3.5 20h17M6 17.5L3.5 20 6 22.5M18 17.5l2.5 2.5-2.5 2.5"/>',
  nodims: '<path d="M12 2.5l5.5 3.2v6.4L12 15.3l-5.5-3.2V5.7z"/><path d="M6.5 5.7L12 8.9l5.5-3.2M12 8.9v6.4"/><path d="M3.5 20h17M6 17.5L3.5 20 6 22.5M18 17.5l2.5 2.5-2.5 2.5"/><path d="M3 3l18 18"/>',
  play: '<path d="M8 5.5l10.5 6.5L8 18.5z" fill="currentColor"/>',
  rest: '<rect x="7" y="7" width="10" height="10" rx="1.2" fill="currentColor"/>',
};
function icoBtn(b, key, ko, en) { // an icon, with its name for hover and screen readers
  const k = key + '|' + LANG; if (b.dataset.ico !== k) { b.dataset.ico = k; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[key]}</svg>`; }
  b.setAttribute('aria-label', L(ko, en)); b.title = L(ko, en);
}
const PV_LABEL = { on: ['사람 O', 'Person'], ghost: ['사람 반투명', 'See-through'], off: ['사람 X', 'No person'] };
function syncSupportBtn() { const b = $('btnSupport'), on = !!S.supOff; b.hidden = !on && !supportable();
  if (propSup()) { const off = !!S.propOff; b.hidden = false; icoBtn(b, off ? 'nosupport' : 'support', off ? '보조 숨김 (누르면 보이기)' : '보조 보임 (누르면 숨기기)', off ? 'Support hidden (show)' : 'Support shown (hide)'); b.setAttribute('aria-pressed', String(off)); return; }
  if (chairTable()) { const off = dv(chairTable()) === 'off', [nk, ne] = chairTable() === 'btable' ? ['바 테이블', 'Bar table'] : ['책상', 'Desk']; b.hidden = false; icoBtn(b, off ? 'nosupport' : 'support', off ? `${nk} 숨김 (누르면 보이기)` : `${nk} 보임 (누르면 숨기기)`, off ? `${ne} hidden (show)` : `${ne} shown (hide)`); b.setAttribute('aria-pressed', String(off)); return; }
  if (dinTable()) { const v = S.dinLvl || 0, [ko, en] = [['보조 보임 (누르면 그릇 숨기기)', 'Support shown (hide the plate)'], ['그릇 숨김 (누르면 의자도 숨기기)', 'Plate hidden (hide the chair too)'], ['보조 숨김 (누르면 보이기)', 'Support hidden (show)']][v]; b.hidden = !S.A.seated; icoBtn(b, v === 2 ? 'nosupport' : v ? 'halfsupport' : 'support', ko, en); b.setAttribute('aria-pressed', String(v === 2)); return; } const half = !on && ((S.cookOff && cookOn()) || (S.deskNoMon && S.place === 'desk') || (S.place === 'vanity' && (S.vanLvl || 0) > 0)), [ko, en] = on ? ['보조 숨김 (누르면 보이기)', 'Support hidden (show)'] : half && cookOn() ? ['인덕션 숨김 (누르면 조리대도 숨기기)', 'Hob hidden (hide the counter too)'] : cookOn() ? ['보조 보임 (누르면 인덕션 숨기기)', 'Support shown (hide the hob)'] : half ? (S.place === 'vanity' ? (S.vanLvl === 1 ? ['상부장 숨김 (누르면 세면대도 숨기기)', 'Cabinet hidden (hide the basin too)'] : ['세면대도 숨김 (누르면 젠다이도 숨기기)', 'Basin hidden too (hide the ledge too)']) : ['모니터 숨김 (누르면 책상도 숨기기)', 'Monitor hidden (hide the desk too)']) : S.place === 'desk' ? ['보조 보임 (누르면 모니터 숨기기)', 'Support shown (hide the monitor)'] : S.place === 'vanity' ? ['보조 보임 (누르면 상부장 숨기기)', 'Support shown (hide the cabinet)'] : ['보조 보임 (누르면 숨기기)', 'Support shown (hide)']; icoBtn(b, on ? 'nosupport' : half ? 'halfsupport' : 'support', ko, en); b.setAttribute('aria-pressed', String(on)); }
/* ---------- line drawing ("pen") mode: everything white, its outlines and creases in ink, like a product sheet. The scene is drawn once
   with its normals (and depth), then a full-screen pass draws ink where depth jumps or the surface turns sharply ---------- */
const PEN = { on: false, blue: false, rt: null };
/* the pen's first picture: each surface's facing in color, and in alpha which part it is (the person all one, 1; each product part its own of 59 steps from 0.77), so two parts meeting flush (a door on its cabinet, a cushion on the seat) still part with a line */
PEN.nm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { pid: { value: 1 } }, vertexShader: 'varying vec3 vN; void main() { vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float pid; varying vec3 vN; void main() { vec3 n = dot(vN, vN) > 0.0 ? normalize(vN) : vec3(0.0, 0.0, 1.0); if (!gl_FrontFacing) n = -n; gl_FragColor = vec4(n * 0.5 + 0.5, pid); }' });
function penIds(on) { // tag each mesh's draw with its part number (put back after)
  if (!on) { for (const [o, f] of PEN.obr) { if (f) o.onBeforeRender = f; else delete o.onBeforeRender; } PEN.obr = null; return; }
  const hm = new Set(); human.traverse((o) => hm.add(o)); PEN.obr = []; let k = 0;
  scene.traverse((o) => { if (!o.isMesh) return; const own = Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') ? o.onBeforeRender : null, f0 = o.onBeforeRender, id = hm.has(o) ? 1 : (196 + (k++ % 59)) / 255; PEN.obr.push([o, own]); o.onBeforeRender = function (...a) { f0.apply(this, a); PEN.nm.uniforms.pid.value = id; PEN.nm.uniformsNeedUpdate = true; }; });
}
PEN.nmH = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }); PEN.nmH.depthFunc = THREE.EqualDepth; PEN.nmH.depthWrite = false; // the head again over itself, marked (alpha one half): its soft folds, the shut eyes and the ears, drawn at a gentler turn
PEN.nmH.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace(/}\s*$/, '\tgl_FragColor.a = 0.5;\n}'); };
function penMarkHead(rt) { const h = R.head; if (!h || !h.visible || !human.visible) return; const m = h.material, ac = renderer.autoClear; h.material = PEN.nmH; renderer.autoClear = false; renderer.setRenderTarget(rt); renderer.render(h, cam); renderer.autoClear = ac; h.material = m; }
PEN.mat = new THREE.ShaderMaterial({
  uniforms: { tN: { value: null }, tD: { value: null }, tN2: { value: null }, tD2: { value: null }, ghost: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, near: { value: 0.1 }, far: { value: 100 }, ortho: { value: 0 }, px: { value: 1 }, thick: { value: 1 }, wt: { value: 1 }, clear: { value: 0 }, paper: { value: new THREE.Color(0xffffff) }, bg: { value: new THREE.Color(0xf3f3f1) }, ink: { value: new THREE.Color(0x55585e) } },
  vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    precision highp float; precision highp sampler2D; // phones sample textures at low precision unless told: the depth came back in coarse steps, drawn as contour lines
    uniform sampler2D tN; uniform sampler2D tD; uniform sampler2D tN2; uniform sampler2D tD2; uniform float ghost; uniform vec2 res; uniform float near, far, ortho, px, thick, wt, clear; uniform vec3 paper, bg, ink;
    float lin(float d) { if (ortho > 0.5) return near + d * (far - near); float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
    bool isMan(float a) { return a > 0.999 || a < 0.55; } // the person: its body (one) or its head pass (one half)
    float edgeAt(sampler2D TN, sampler2D TD, vec2 uv, vec2 o, float d0, float l0, vec3 n0, float crease) {
      float da = texture2D(TD, uv + o).x, db = texture2D(TD, uv - o).x;
      if (!(da < 1.0)) return 1.0; // the outline sits on the object's own edge pixel
      float la = lin(da), st = la - l0, slope = db < 1.0 ? l0 - lin(db) : 0.0;
      float id0 = texture2D(TN, uv).a, ida = texture2D(TN, uv + o).a;
      float soft = id0 < 0.55 ? 1.0 : 0.0; // the head: a finer step in depth counts
      float thr = mix(0.025, 0.012, soft) * l0 + 1.5 * abs(slope);
      float e = smoothstep(0.8, 1.2, (st - max(slope, 0.0)) / thr); // the near side of a real jump in depth: further than the surface's own slope carries it; eased across the threshold so a line near it does not break into dashes
      float fz = abs(n0.z), past = st - 3.0 * max(slope, 0.0); if (past > 0.003 * l0) e = max(e, smoothstep(0.36, 0.18, fz) * smoothstep(0.003, 0.008, past / l0)); // a silhouette with something close behind it: the near surface turned edge-on
      if (abs(ida - id0) > 0.002 && st > 0.0015 * l0) { bool m0 = isMan(id0), ma = isMan(ida); if (m0 != ma) e = max(e, smoothstep(0.0015, 0.004, st / l0)); } // the person against the product (a hand round a handle, a cup at the lips): on the nearer one; flush (a strap lying in the skin) draws nothing
      if (id0 > 0.76 && ida > 0.76 && max(id0, ida) < 0.999 && abs(ida - id0) > 0.002 && (st > 0.002 * l0 || (crease > 0.5 && st > -0.002 * l0))) e = 1.0; // where one product part meets another: on the nearer one (flush: on one side only)
      if (crease > 0.5 && abs(st - slope) < 0.006 * l0) { vec3 na = texture2D(TN, uv + o).xyz * 2.0 - 1.0; e = max(e, mix(smoothstep(0.28, 0.42, 1.0 - dot(n0, na)), smoothstep(0.28, 0.44, 1.0 - dot(n0, na)), soft)); } // a sharp turn of the surface, drawn on one side only
      return e;
    }
    float edges(sampler2D TN, sampler2D TD, vec2 uv, vec2 s, out float d0) {
      d0 = texture2D(TD, uv).x; float l0 = lin(d0); vec3 n0 = texture2D(TN, uv).xyz * 2.0 - 1.0;
      if (!(d0 < 1.0)) return 0.0;
      return max(max(edgeAt(TN, TD, uv, vec2(s.x, 0.0), d0, l0, n0, 1.0), edgeAt(TN, TD, uv, vec2(-s.x, 0.0), d0, l0, n0, 0.0)), max(edgeAt(TN, TD, uv, vec2(0.0, s.y), d0, l0, n0, 1.0), edgeAt(TN, TD, uv, vec2(0.0, -s.y), d0, l0, n0, 0.0)));
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / res, s = px / res;
      float d0; float e = edges(tN, tD, uv, s, d0), dd;
      for (int i = 0; i <= 2; i++) for (int j = 0; j <= 2; j++) { float w = clamp(thick + 1.0 - float(max(i, j)), 0.0, 1.0); if ((i == 0 && j == 0) || w <= 0.0) continue; e = max(e, w * edges(tN, tD, uv + vec2(float(i), float(j)) * s, s, dd)); } // spread each line by a pixel or two; a part pixel for a part weight, drawn fainter
      e *= wt; // under a whole pixel: the one-pixel line drawn part strength
      vec3 col = mix(d0 < 1.0 ? paper : bg, ink, clamp(e, 0.0, 1.0));
      if (ghost > 0.5) { float d1; float e2 = edges(tN2, tD2, uv, s, d1); if (d1 < 1.0) col = mix(col, paper, 0.3); col = mix(col, ink, 0.45 * clamp(e2, 0.0, 1.0)); } // the see-through person: a pale veil and faint lines over everything, the product's lines showing through
      float a = clear > 0.5 ? max(d0 < 1.0 ? 1.0 : 0.0, clamp(e, 0.0, 1.0)) : 1.0; // no background: only the paper and the lines are drawn
      if (clear > 0.5 && d0 >= 1.0) col = ink;
      gl_FragColor = vec4(col * a, a);
    }`,
  depthTest: false, depthWrite: false,
});
PEN.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), PEN.mat); PEN.quad.frustumCulled = false;
PEN.scene = new THREE.Scene(); PEN.scene.add(PEN.quad); PEN.cam = new THREE.Camera();
function ceilPitch() { return Math.min(45, Math.abs(S.ceil.a || 0)); } // the roof's pitch (°): 0 flat; a slope kept from before the gable reads as its size
function ceilChecks(out) { // with the ceiling on: the product's top and the person's head against it
  if (!S.ceil.on || !out) return;
  const add = (k, v, level) => { out.checks.push({ k, v, level }); if (RANK[level] > RANK[out.verdict]) out.verdict = level; };
  const at = (z) => S.ceil.h / 1000 + Math.tan((ceilPitch() * Math.PI) / 180) * Math.max(0, S.ceil.d / 2000 - Math.abs(z - human.position.z / 2)); // a pitched ceiling: its height over this spot, up from the eaves (z = ±D/2) to the ridge
  const pb = new THREE.Box3().setFromObject(product), top = pb.max.y, c = Math.min(at(pb.min.z), at(pb.max.z)), d = c - top, hp = human.localToWorld(new V3(0, 0, 0)), head = hp.y + (S.A.seated ? 0 : S.A.H), ch = at(hp.z), hd = ch - head;
  add(L('천장', 'Ceiling'), `${mmi(c)}${uSp()}mm · ` + (d < 0 ? L(`제품이 천장보다 ${mmi(-d)}mm 높아 안 들어가요`, `the product is ${mmi(-d)} mm too tall to fit`) : L(`제품 위로 ${mmi(d)}mm`, `${mmi(d)} mm above the product`) + (d < 0.05 ? L(' · 거의 닿아요', ' · nearly touching') : '')), d < 0 ? 'bad' : d < 0.05 ? 'warn' : 'good');
  if (!S.A.seated) { const reach = S.A.shoulderY + S.A.armLen; add(L('머리 위', 'Headroom'), L(`머리 위 ${mmi(hd)}mm · 팔을 뻗으면 ${reach >= ch ? '천장에 닿아요' : `천장까지 ${mmi(ch - reach)}mm`}`, `${mmi(hd)} mm above the head · arms up ${reach >= ch ? 'touch the ceiling' : `stop ${mmi(ch - reach)} mm short`}`), hd < 0.1 ? 'bad' : 'info'); }
}
/* the pen drawn at twice the size and shrunk: four pixels to one, so lines take soft in-between shades as a drawing does, not stair steps.
   Live, only once the view has stood still a few frames: drawn once, then shown again until something changes; while moving, the plain size */
PEN.blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = texture2D(t, v); }', depthTest: false, depthWrite: false, transparent: false })); PEN.blit.frustumCulled = false;
PEN.blitScene = new THREE.Scene(); PEN.blitScene.add(PEN.blit); PEN.ver = 0; PEN.still = 0;
function penSig(sz) { cam.updateMatrixWorld(); return [JSON.stringify(S), cam.matrixWorld.elements.join(), cam.projectionMatrix.elements.join(), PEN.blue, personVis(), human.visible, marker.visible, scene.background && scene.background.isColor ? scene.background.getHex() : 0, sz.x, sz.y, PEN.ver, anim.phase].join('|'); }
/* what is on screen, boiled down to two numbers: the shapes (where every part stands: the shadows follow these) and the look (the view, the colors, the light).
   Turning the view changes neither shape nor shadow, so only the picture itself is drawn again; with nothing changed at all, nothing is */
const CALM = { n: 0, m: 0, t: 0, key: '', pose: null }; // how many frames in a row nothing but the view has changed
const DRAW = { shape: 0, look: 0, cam: 0, did: false, tris: 0, dirty: true, until: 0, t: 0, frame: -1, f: new Float32Array(16) }; DRAW.i = new Int32Array(DRAW.f.buffer);
{ const f = renderer.setSize; renderer.setSize = function (...a) { DRAW.dirty = true; return f.apply(this, a); }; } // a resized canvas comes back blank
for (const e of ['visibilitychange', 'pageshow', 'focus']) addEventListener(e, () => { DRAW.dirty = true; }, true); canvas.addEventListener('webglcontextrestored', () => { DRAW.dirty = true; });
function drawSig() {
  const F = DRAW.f, I = DRAW.i; let a = 17, b = 23, n = 0;
  const mixA = (v) => { a = Math.imul(a ^ v, 16777619); a ^= a >>> 13; }, mixB = (v) => { b = Math.imul(b ^ v, 16777619); b ^= b >>> 13; }, num = (v) => { F[0] = +v || 0; mixB(I[0]); };
  const mat = (m) => { mixB(m.id); if (!(m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass)) mixB(m.version); num(m.opacity); num(m.roughness); num(m.metalness); num(m.envMapIntensity); if (m.color) mixB(m.color.getHex()); if (m.emissive) { mixB(m.emissive.getHex()); num(m.emissiveIntensity); } mixB((m.transparent ? 1 : 0) | (m.visible ? 2 : 0) | (m.depthWrite ? 4 : 0) | (m.side << 3));
    if (m.map) { mixB(m.map.id); mixB(m.map.version); num(m.map.offset.x); num(m.map.offset.y); num(m.map.repeat.x); num(m.map.rotation); if (m.map.isVideoTexture) DRAW.dirty = true; } if (m.emissiveMap) { mixB(m.emissiveMap.id); mixB(m.emissiveMap.version); num(m.emissiveMap.offset.x); num(m.emissiveMap.offset.y); }
    if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (typeof v === 'number') num(v); } };
  const walk = (o) => {
    if (!o.visible) return;
    if (o.geometry) {
      const shp = o !== CS.plane && o !== marker && (o.isMesh || o.isInstancedMesh), mx = shp ? mixA : mixB, g = o.geometry, p = g.attributes.position, e = o.matrixWorld.elements;
      for (let i = 0; i < 16; i++) F[i] = e[i]; for (let i = 0; i < 16; i++) mx(I[i]);
      mx(g.id); if (p) mx(p.version | 0); mx(Math.min(g.drawRange.count, 1e9) | 0); if (g.index) mx(g.index.version); if (o.instanceMatrix) { mx(o.instanceMatrix.version); mx(o.count); }
      if (o.morphTargetInfluences) { for (const v of o.morphTargetInfluences) { F[0] = v; mx(I[0]); } }
      if (o.material) { if (Array.isArray(o.material)) o.material.forEach(mat); else mat(o.material); }
      if (p) n += ((g.index ? g.index.count : p.count) / 3) * (o.isInstancedMesh ? o.count : 1);
    } else if (o.isLight) { mixB(o.color.getHex()); num(o.intensity); num(o.matrixWorld.elements[12]); num(o.matrixWorld.elements[13]); num(o.matrixWorld.elements[14]); }
    for (const c of o.children) walk(c);
  };
  scene.updateMatrixWorld(); cam.updateMatrixWorld(); walk(scene);
  for (const v of [sun.position.x, sun.position.y, sun.position.z, sun.target.position.x, sun.target.position.z, sun.shadow.camera.right, sun.shadow.radius]) { F[0] = v; mixA(I[0]); }
  if (scene.background && scene.background.isColor) mixB(scene.background.getHex()); if (scene.environment) mixB(scene.environment.id);
  const l = b; b = 29; for (const m of [cam.matrixWorld, cam.projectionMatrix]) for (const v of m.elements) num(v); if (scene.fog) { num(scene.fog.near); num(scene.fog.far); mixB(scene.fog.color.getHex()); } // the view, by itself
  const ch = a !== DRAW.shape || DRAW.dirty, lk = l !== DRAW.look, r = ch || lk || b !== DRAW.cam; DRAW.shape = a; DRAW.look = l; DRAW.cam = b; DRAW.tris = n; DRAW.dirty = false;
  CALM.n = ch || lk ? 0 : CALM.m + 1;
  if (ch) DRAW.owe = true; if (ch) DRAW.until = performance.now() + 600; // the scene's outline is measured every 0.4 s: a little longer than that, so the last shadow is the settled one
  return r;
}
/* on a phone, two things made a big product stall:
   - its new materials: the first picture waited for the graphics card to get each one ready. They are now got ready beside the page, the last picture staying up meanwhile (a second and a half at most)
   - painting: turning the view paints every pixel anew. While it moves, a heavy scene (or a phone that falls behind) is painted at a lower resolution, and sharp again the moment it rests */
const EASE = { wait: false, t: 0, low: false, full: 0, mt: 0, src: null };
function easeReady() { // false: not yet, keep the last picture
  if (!PHONE_W || renderer.xr.isPresenting) return true;
  if (EASE.wait) { if (performance.now() - EASE.t < 1500) return false; EASE.wait = false; return true; }
  if (EASE.src === holder.userData) return true; EASE.src = holder.userData; // made anew with every build
  if (!renderer.compileAsync || !DRAW.t || !renderer.extensions.has('KHR_parallel_shader_compile')) return true;
  const n = renderer.info.programs.length, my = (EASE.t = performance.now()); EASE.wait = true;
  renderer.compileAsync(scene, cam).catch(() => {}).then(() => { if (EASE.t === my) { EASE.wait = false; DRAW.dirty = true; } });
  if (renderer.info.programs.length === n) { EASE.wait = false; return true; } // nothing new
  return false;
}
function easeFull() { if (EASE.low) { EASE.low = false; renderer.setPixelRatio(EASE.full); } } // before a drawing or a picture to save
function easeRes(turning, now) { // true: the size has just changed, so the picture must be drawn
  if (!PHONE_W || renderer.xr.isPresenting) return false;
  if (turning) EASE.mt = now; const low = EASE.low ? now - EASE.mt < 220 : turning && (DRAW.tris > 120000 || LITE.ms > 0.024);
  if (low === EASE.low) return false; if (low) EASE.full = renderer.getPixelRatio(); const to = low ? Math.min(EASE.full, 1.25) : EASE.full; EASE.low = low; if (to === renderer.getPixelRatio()) return false;
  const d = DRAW.dirty; renderer.setPixelRatio(to); DRAW.dirty = d; return true; // the shapes are the same: the shadows stay
}
function drawScene(live) {
  DRAW.did = false; if (!live || PEN.on) easeFull(); else if (!easeReady()) return;
  airFog(cam, cam === perspCam ? controlsP.target : controlsO.target);
  groundLine.visible = isTrueScale() && S.view !== 'top';
  if (S.view !== 'first' && R.head.parent) { const hb = new THREE.Box3().setFromObject(R.head), c = hb.getCenter(new V3()), h = hb.getSize(new V3()).multiplyScalar(0.5), d = cam.position.clone().sub(c); R.head.visible = (d.x / h.x) ** 2 + (d.y / h.y) ** 2 + (d.z / h.z) ** 2 > 0.9; } // the camera pushed into the head: the face's inside (lids, lips) would hang in front as grey shards
  const lite = live && LITE.on && !PEN.on; if (lite) LITE.n++; else LITE.n = 0;
  if (!PEN.on) {
    PEN.still = 0; const sm = renderer.shadowMap;
    if (!live) { DRAW.dirty = true; contactShadow(); nearDraw(aoRender); return; } // a picture to save: everything anew
    const now = performance.now(), moved = drawSig(), shapes = now < DRAW.until, last = !shapes && DRAW.owe; if (last) DRAW.owe = false; const sized = easeRes(moved || (shapes && LITE.on), now); // last: once it has settled the shadows are drawn once more, so a slow phone that skipped some never keeps an old one
   // the shadows only while something in the scene is moving, and a moment after
    if (!moved && !shapes && !last && !sized && DRAW.frame === renderer.info.render.frame && now - DRAW.t < 500) return; // nothing changed since the last frame: the picture on screen stands (a phone rests instead of drawing it 60 times a second)
    DRAW.did = true; if (last || (shapes && (lite ? LITE.n % 4 === 1 : !LITE.slow || LITE.s % 4 === 0))) contactShadow();
    sm.autoUpdate = false; if (last || (shapes && (lite ? LITE.n % 3 === 1 : !LITE.slow || LITE.s % 4 === 0))) sm.needsUpdate = true; LITE.s++;
    try { nearDraw(lite ? () => renderer.render(scene, cam) : aoRender); } finally { sm.autoUpdate = true; }
    DRAW.t = performance.now(); DRAW.frame = renderer.info.render.frame; return;
  }
  contactShadow(); DRAW.dirty = true; DRAW.did = true;
  const sz0 = renderer.getDrawingBufferSize(new THREE.Vector2());
  let ss = 2;
  if (live) { const sig = penSig(sz0); PEN.still = sig === PEN.sig ? PEN.still + 1 : 0; PEN.sig = sig; if (PEN.still < 4) ss = 1; else if (PEN.hqSig === sig) ss = 0; } // moving: plain; still a moment: once at twice the size; then the same again
  else if (sz0.x * sz0.y > 4e6) ss = 1; // a large picture to save: already fine enough
  if (ss === 0) { const gv = groundLine.visible; penShow(); penGround(gv); return; }
  const sz = sz0.clone().multiplyScalar(ss);
  let out = null;
  if (ss > 1) { if (!PEN.hq || PEN.hq.width !== sz.x || PEN.hq.height !== sz.y) { if (PEN.hq) PEN.hq.dispose(); PEN.hq = new THREE.WebGLRenderTarget(sz.x, sz.y, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); } out = PEN.hq; }
  if (!PEN.rt || PEN.rt.width !== sz.x || PEN.rt.height !== sz.y) { if (PEN.rt) { PEN.rt.depthTexture.dispose(); PEN.rt.dispose(); } PEN.rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { depthTexture: new THREE.DepthTexture(sz.x, sz.y, THREE.FloatType) }); }
  const bg = scene.background, sh = renderer.shadowMap.enabled, fv = matMesh.visible;
  const gv = groundLine.visible; groundLine.visible = false;
  const cv = ceiling.visible; if (cam.position.y > S.ceil.h / 1000) ceiling.visible = false; // seen from above, the ceiling is not drawn (in lines either)
  ceilLines.visible = false; // its outline is for the shaded look: the pen finds the edges itself
  scene.background = null; scene.overrideMaterial = PEN.nm; matMesh.visible = false; // the floor is the paper
  const hg = GEO.head, hpen = hg && hg.userData.penN; if (hpen) { hg.setAttribute('normal', hpen); hg.setAttribute('position', hg.userData.penP); } // eyes drawn closed: no upper lid line
  const gh = personVis() === 'ghost' && human.visible, mkRT = () => new THREE.WebGLRenderTarget(sz.x, sz.y, { depthTexture: new THREE.DepthTexture(sz.x, sz.y, THREE.FloatType) });
  if (gh && (!PEN.rt2 || PEN.rt2.width !== sz.x || PEN.rt2.height !== sz.y)) { if (PEN.rt2) { PEN.rt2.depthTexture.dispose(); PEN.rt2.dispose(); } PEN.rt2 = mkRT(); }
  if (gh) human.visible = false; // the person see-through: drawn apart, so what is behind keeps its lines
  const n0 = cam.near; if (cam.isPerspectiveCamera) { cam.near = penNear(); cam.updateProjectionMatrix(); } // the near plane up to just short of the nearest thing: phones whose depth is coarse (16 bit) lose thin walls' order otherwise, and draw them speckled
  penIds(true); renderer.setRenderTarget(PEN.rt); renderer.setClearColor(0x8080ff, 1); renderer.clear(); renderer.render(scene, cam); if (!gh) penMarkHead(PEN.rt);
  if (gh) { human.visible = true; const hid = scene.children.filter((o) => o !== human && o.visible); for (const o of hid) o.visible = false; renderer.setRenderTarget(PEN.rt2); renderer.clear(); renderer.render(scene, cam); penMarkHead(PEN.rt2); for (const o of hid) o.visible = true; }
  penIds(false);
  if (hpen) { hg.setAttribute('normal', hg.userData.baseN); hg.setAttribute('position', hg.userData.baseP); }
  renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0); scene.overrideMaterial = null; scene.background = bg; matMesh.visible = fv; ceiling.visible = cv; ceilLines.visible = true; groundLine.visible = gv; renderer.shadowMap.enabled = sh;
  const u = PEN.mat.uniforms; u.tN.value = PEN.rt.texture; u.tD.value = PEN.rt.depthTexture; u.ghost.value = gh ? 1 : 0; u.tN2.value = gh ? PEN.rt2.texture : PEN.rt.texture; u.tD2.value = gh ? PEN.rt2.depthTexture : PEN.rt.depthTexture; u.res.value.set(sz.x, sz.y); u.near.value = cam.near; u.far.value = cam.far; u.ortho.value = cam.isOrthographicCamera ? 1 : 0; u.px.value = 1; u.clear.value = bg ? 0 : 1; { const w = 1.0 * renderer.getPixelRatio() * ss; u.thick.value = Math.max(w - 1, 0); u.wt.value = Math.min(w, 1); } /* lines 0.7 screen px wide at any density: device pixels past the first spread fainter, under one pixel the line is drawn lighter */ penInk(u); if (bg && bg.isColor) u.bg.value.copy(bg).convertLinearToSRGB(); // the shader writes straight to the screen: the background in screen color, so it stays as it was // a 1-device-pixel line at any screen density
  renderer.setRenderTarget(out); renderer.render(PEN.scene, PEN.cam); renderer.setRenderTarget(null);
  if (cam.near !== n0) { cam.near = n0; cam.updateProjectionMatrix(); }
  if (out) { PEN.hqSig = live ? PEN.sig : null; penShow(); }
  penGround(gv);
}
const NEAR_T = { m: new THREE.Matrix4(), p: null, q: null };
function penNear() { // how far the nearest drawn thing is from the eye, less a margin (m)
  const c = cam.getWorldPosition(new V3()), p = NEAR_T.p || (NEAR_T.p = new V3()), q = NEAR_T.q || (NEAR_T.q = new V3()); let m = Infinity;
  scene.traverseVisible((o) => { if (!(o.isMesh || o.isLine || o.isPoints) || !o.geometry) return; let b; if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); b = o.boundingBox; } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b = o.geometry.boundingBox; } if (!b || b.isEmpty() || !isFinite(b.min.x + b.max.x)) return;
    p.copy(c).applyMatrix4(NEAR_T.m.copy(o.matrixWorld).invert()); q.copy(p).clamp(b.min, b.max).applyMatrix4(o.matrixWorld); const d = c.distanceTo(q); if (d < m) m = d; }); // to its box, not its ball: a wide thin floor is far below the eye, not round it
  return clamp(isFinite(m) ? m * 0.6 : 0.02, 0.02, 3);
}
/* draw with the near plane drawn up to the scene: the depth's steps are many times finer, so thin sheets lying on one another (a belt on a floor, a print on a box) no longer trade places as the view turns */
function nearDraw(fn) { if (!cam.isPerspectiveCamera || renderer.xr.isPresenting) { fn(); return; } const n0 = cam.near; cam.near = Math.max(n0, penNear()); cam.updateProjectionMatrix(); try { fn(); } finally { cam.near = n0; cam.updateProjectionMatrix(); } }
function penShow() { PEN.blit.material.uniforms.t.value = PEN.hq.texture; const ac = renderer.autoClear; renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(PEN.blitScene, PEN.cam); renderer.autoClear = ac; } // the big drawing, shrunk to the screen: each screen pixel the mean of four
function penGround(gv) {
  if (gv) { const ac = renderer.autoClear, vis = []; scene.traverse((o) => { if (o !== scene && o !== groundLine && o.visible && (o.isMesh || o.isLine || o.isPoints || o.isSprite)) { vis.push(o); o.visible = false; } }); const bg2 = scene.background; scene.background = null; renderer.autoClear = false; renderer.clearDepth(); renderer.render(scene, cam); renderer.autoClear = ac; scene.background = bg2; for (const o of vis) o.visible = true; } // the floor line over the drawing
}
const topCtrl = () => S.face === 'top' && S.action !== 'dispense'; // a control on top: set how far back it sits, as a front one's height
const hexRGB = (c, h) => { const n = parseInt(String(h).trim().replace('#', ''), 16); return c.setRGB(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); }; // straight screen values: the shader writes to the screen as is
PEN.paper0 = PEN.mat.uniforms.paper.value.clone(); PEN.ink0 = PEN.mat.uniforms.ink.value.clone();
function penInk(u) { if (PEN.blue) { hexRGB(u.paper.value, '#ebeef7'); hexRGB(u.ink.value, tok('--foam')); } else { u.paper.value.copy(PEN.paper0); u.ink.value.copy(PEN.ink0); } } // the blueprint pen: pale blue paper, the site orange for lines
function penNext() { if (!PEN.on) { PEN.on = true; PEN.blue = false; } else if (!PEN.blue) PEN.blue = true; else { PEN.on = false; PEN.blue = false; } } // render, pen, blue pen, back to render
function syncPenBtn() { const b = $('btnPen'); if (PEN.on && PEN.blue) icoBtn(b, 'pen', '컬러 선화 (누르면 렌더로)', 'Color line drawing (press for render)'); else if (PEN.on) icoBtn(b, 'pen', '선화 모드 (누르면 컬러 선화로)', 'Line drawing (press for color lines)'); else icoBtn(b, 'render', '렌더 모드 (누르면 선화로)', 'Render (press for line drawing)'); b.setAttribute('aria-pressed', String(PEN.on)); b.classList.toggle('penblue', PEN.on && PEN.blue); for (const l of document.querySelectorAll('.look[data-look="pen"]')) l.classList.toggle('penblue', PEN.on && PEN.blue); } // the icon shows the mode in use
function syncGuidesBtn() { const b = $('btnGuides'); icoBtn(b, S.guides ? 'dims' : 'nodims', S.guides ? '치수 표시 켜짐' : '치수 표시 꺼짐', S.guides ? 'Dimensions on' : 'Dimensions off'); b.setAttribute('aria-pressed', String(!!S.guides)); }
function syncGhostBtn() { const v = personVis(), b = $('btnGhost'), [ko, en] = PV_LABEL[v]; b.hidden = false; icoBtn(b, v === 'on' ? 'person' : v === 'ghost' ? 'ghost' : 'noperson', ko, en); b.setAttribute('aria-pressed', String(v !== 'on')); }
/* the view buttons: pressed again, 3rd person turns isometric, front turns to the back, side to the other side */
const CUBE = '<path d="M4 8h12v12H4zM4 8l4-4h12v12l-4 4M16 8l4-4" fill="none"/>', VIEW_ALT = {
  third: [['3인칭', '3rd person', '<rect x="3" y="7" width="12.5" height="10" rx="2" stroke="none"/><path d="M16.5 12L21 8.2v7.6z" stroke="none"/>'], ['아이소메트릭', 'Isometric', '<path class="f" d="M4 8l4-4h12l-4 4z"/><path class="f2" d="M4 8h12v12H4z"/><path class="f3" d="M16 8l4-4v12l-4 4z"/>' + CUBE]],
  front: [['정면', 'Front', '<path class="f" d="M4 8h12v12H4z"/>' + CUBE], ['후면', 'Back', '<path class="f" d="M8 4h12v12H8z"/>' + CUBE]],
  top: [['평면', 'Top', '<path class="f" d="M4 8l4-4h12l-4 4z"/>' + CUBE], ['밑면', 'Bottom', '<path class="f" d="M4 20l4-4h12l-4 4z"/>' + CUBE]],
  side: [['측면 R', 'Side (R)', '<path class="f" d="M16 8l4-4v12l-4 4z"/>' + CUBE], ['측면 L', 'Side (L)', '<path class="f" d="M4 8l4-4v12l-4 4z"/>' + CUBE]],
};
function syncViewBtns() {
  for (const b of $('views').querySelectorAll('[data-view]')) {
    const k = b.dataset.view, on = k === S.view || (k === 'third' && S.view === 'bird'), A = VIEW_ALT[k];
    b.setAttribute('aria-pressed', String(on));
    if (!A) continue;
    const alt = (k === 'third' && S.view === 'bird') || (on && k !== 'third' && S.viewFlip), [ko, en, svg] = A[alt ? 1 : 0], l = b.querySelector('.vl'), ic = b.querySelector('.vi');
    if (ic.dataset.k !== String(alt)) { ic.innerHTML = svg; ic.dataset.k = String(alt); }
    if (k === 'side') b.dataset.side = alt ? 'L' : 'R'; if (k === 'front') b.dataset.side = alt ? 'B' : 'F';
    l.dataset.ko = ko; l.dataset.en = en; l.textContent = L(ko, en); b.title = L(ko, en) + L(' · 한 번 더 누르면 바뀌어요', ' · press again to turn'); b.setAttribute('aria-label', L(ko, en));
  }
}
function pressView(k) { // the same button again: its other view
  if (k === 'third' && (S.view === 'third' || S.view === 'bird')) return setView(S.view === 'third' ? 'bird' : 'third');
  if ((k === 'front' || k === 'side' || k === 'top') && S.view === k) { S.viewFlip = !S.viewFlip; return setView(k, true); } // round to the back, the other side, or underneath
  if (k === 'first' && S.view === 'first') { if (S.fpFill) return setView('first'); return fpFill(); } // again: the product near filling the view; and again: back to the eyes' own view
  setView(k);
}
/* first person, pressed again: the gaze straight at the product and the view narrowed till it nearly fills the frame */
function fpFill() {
  if (!fpState.eye || !product.children.length) return;
  const b = visBox(product), c = b.getCenter(new V3()), r = b.getSize(new V3()).length() / 2, d = c.clone().sub(fpState.eye), dist = d.length(); if (dist < 0.02) return; d.normalize();
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), aspect = (stage.clientWidth || 1) / (stage.clientHeight || 1);
  fpLook.yaw += wrap(Math.atan2(d.x, d.z) - fpState.yaw); fpLook.pitch += Math.asin(clamp(d.y, -1, 1)) - fpState.pitch;
  const half = Math.atan(Math.min(0.99, r / dist) / 0.85); perspCam.fov = clamp((2 * Math.atan(Math.tan(half) / Math.min(1, aspect)) * 180) / Math.PI, 3, 100); perspCam.updateProjectionMatrix();
  S.fpFill = true;
}
function setView(v, keepFlip) {
  S.fpFill = false;
  if (!keepFlip) S.viewFlip = false;
  S.view = v;
  syncGhostBtn();
  syncViewBtns();
  if (meas.on && !isTrueScale()) setMeasure(false); // the ruler works on the flat views
  if (ONE.on && !isTrueScale()) { ONE.on = false; syncOne(); } // 1:1 is for the flat views
  syncBodyVis();
  fpLook.yaw = 0; fpLook.pitch = 0;
  sunFit(); nearFit(); // the lights follow to the side looked at
  syncLens();
  fitView();
}
function syncLens() {
  const lens = S.view === 'first' ? S.lensFP : S.lens;
  $('lensVal').textContent = lens; $('lensDial').classList.toggle('l3', lens > 99); $('lensDial').disabled = isOrtho(); for (const id of ['lensDef', 'lensDial']) $(id).style.opacity = isOrtho() ? 0.45 : ''; // the lens greyed in a flat view; the light beside it still works
  $('vhint').hidden = S.view !== 'first' && !meas.on;
  if (meas.on) $('vhint').textContent = L('드래그: 상자 크기 · 두 번 클릭: 거리', 'Drag: box size · two clicks: distance');
  else if (S.E) $('vhint').textContent = L(`눈높이 ${mmi(S.E.land.eyeY)}mm 시야 · 드래그해서 둘러보기`, `Eye height ${mmi(S.E.land.eyeY)} mm · drag to look around`);
}
/* + / − / 기본: works in every view (ortho views scale, 3인칭 moves closer, 1인칭 narrows the view) */
/* zooming in closes on the product (earbuds on a face, a ring on a finger), not on the middle of the person */
function mainBox() { // the product alone, without the mockups set beside it
  const side = holder.children.filter((c) => c.userData.unit && c.visible); side.forEach((c) => (c.visible = false));
  try { return visBox(product); } finally { side.forEach((c) => (c.visible = true)); }
}
function visBox(obj) { // the box round what is actually drawn (hidden spouts, trays and markers left out)
  const b = new THREE.Box3(), t = new THREE.Box3();
  obj.updateMatrixWorld(true);
  obj.traverseVisible((m) => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); });
  return b;
}
/* what zooming in closes on: the product as drawn. A big piece (a table, a cabinet, a floor lamp) closes on the part that is used —
   the keyboard, the door handle, the switch under the shade — not on the empty middle of its box. In first person, the part being used;
   sitting on it, the seat's front edge by the knees. */
function zoomFocus() {
  const u = holder.userData, b = visBox(product);
  if (b.isEmpty()) return product.getWorldPosition(new V3());
  if (u.focusPts) { // earbuds: the one nearer the camera (the far one is behind the head)
    const cp = cam.getWorldPosition(new V3()), dir = cam.getWorldDirection(new V3()), depth = (p) => p.clone().sub(cp).dot(dir);
    return u.focusPts.map((p) => holder.localToWorld(p.clone())).sort((a, c) => depth(a) - depth(c) || a.x - c.x)[0];
  }
  if (u.focus) return holder.localToWorld(u.focus.clone()); // a lamp: its shade
  if (S.view !== 'first' && S.pv !== 'off' && human.visible) { const sz = b.getSize(new V3()); if (Math.max(sz.x, sz.z) > 6) return visBox(human).getCenter(new V3()); } // a field, a court, a rink: zooming in closes on the person standing in it, not on the empty middle of the ground
  if (S.view === 'first' && S.A.chair === 'product') return new V3(0, 0.3 * dims().H, 0); // sitting on it: its front, between the shins
  if (S.view === 'first' && isFurniture()) return controlWorld();
  if (isFurniture() && S.shape === 'desk' && !['drawer', 'wardrobe'].includes(furn()) && S.view !== 'top') { const c = b.getCenter(new V3()); c.y = Math.min(b.max.y, dims().H) - 0.03; return c; } // a table: its top (not a monitor or tap on it, not the empty space between the legs); a cabinet: its middle
  return b.getCenter(new V3());
}
/* the person in the way: seen from the camera, is most of the product behind the body? then the person turns see-through by itself
   (only while you have not picked 사람 O / 반투명 / X yourself) — checked a few frames after the view, the zoom or a drag changes */
let ghostWait = 0;
const queueGhostCheck = (n = 3) => { ghostWait = Math.max(ghostWait, n); };
function hiddenByPerson() {
  if (S.pv || !human.visible) return false;
  const b = visBox(product); if (b.isEmpty()) return false;
  human.updateMatrixWorld(true); product.updateMatrixWorld(true); cam.updateMatrixWorld();
  const pts = [], hm = [];
  product.traverseVisible((m) => { if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return; const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 24)); for (let i = 0; i < pos.count; i += step) pts.push(new V3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)); });
  const pc = b.getCenter(new V3()), near = b.getSize(new V3()).length() / 2 + 0.1, wp = new V3();
  human.traverseVisible((m) => { if (m.isMesh && m.getWorldPosition(wp).distanceTo(pc) > near) hm.push(m); }); // the hand holding it doesn't count as hiding it
  const rc = new THREE.Raycaster(), every = Math.max(1, Math.floor(pts.length / 90));
  let any = 0, blocked = 0;
  for (let i = 0; i < pts.length; i += every) {
    const p = pts[i], q = p.clone().project(cam); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || q.z > 1) continue; // off screen
    rc.setFromCamera(new THREE.Vector2(q.x, q.y), cam);
    const far = p.clone().sub(rc.ray.origin).dot(rc.ray.direction), hh = rc.intersectObjects(hm, false)[0];
    any++; if (hh && hh.distance < far - 0.01) blocked++;
  }
  return any >= 6 && blocked / any > 0.6;
}
controlsP.addEventListener('end', () => queueGhostCheck(20)); controlsO.addEventListener('end', () => queueGhostCheck(20));
const ZOOM_PULL = 0.45; // each click in moves the view this far toward the product
/* how much of the screen the product (one earbud, for a pair) takes, 0–1 */
function productShare() {
  const u = holder.userData, b = u.focusPts ? new THREE.Box3().setFromCenterAndSize(zoomFocus(), new V3(0.04, 0.04, 0.04)) : visBox(product);
  if (b.isEmpty()) return 1;
  cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new V3(x, y, z).project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return Math.max(x1 - x0, y1 - y0) / 2;
}
/* 1:1 on screen: measured once with a ruler against a bar of known pixels; then the flat views show things at their real size (the scale set
   from the view's height in CSS pixels). Zooming leaves it */
const ONE = { on: false, ppmm: (() => { try { return +localStorage.getItem('hs.ppmm') || 0; } catch { return 0; } })() };
function applyOne() { if (!ONE.on || !isTrueScale() || !(ONE.ppmm > 0)) return; const h = stage.clientHeight || 1; orthoCam.zoom = (ONE.ppmm * 1000 * (orthoCam.top - orthoCam.bottom)) / h; orthoCam.updateProjectionMatrix(); ONE.zoom = orthoCam.zoom; const c = new THREE.Box3().setFromObject(holder).getCenter(new V3()), t = controlsO.target, d = orthoCam.getWorldDirection(new V3()), mv = c.sub(t); mv.addScaledVector(d, -mv.dot(d)); t.add(mv); orthoCam.position.add(mv); controlsO.update(); } // at real size, the product in the middle
function syncOne() { $('btn11').setAttribute('aria-pressed', String(ONE.on)); $('oneBadge').hidden = !ONE.on; }
function setOne(on) { ONE.on = !!on && ONE.ppmm > 0; syncOne(); if (ONE.on && !isTrueScale()) setView('front'); else fitView(); }
function zoomView(f) {
  queueGhostCheck();
  if (ONE.on) { ONE.on = false; syncOne(); } // zoomed: no longer 1:1
  if (f < 1 && productShare() < 0.12) f *= f; // a small thing far off: bigger steps until it fills a good part of the view
  if (isOrtho()) {
    const z0 = orthoCam.zoom, z1 = clamp(z0 / f, 0.2, 15), k = z0 / z1, c = zoomFocus(), t = controlsO.target, mv = c.clone().add(t.clone().sub(c).multiplyScalar(k < 1 ? 1 - ZOOM_PULL : k)).sub(t);
    orthoCam.zoom = z1; orthoCam.updateProjectionMatrix();
    t.add(mv); orthoCam.position.add(mv); controlsO.update();
    return;
  }
  if (S.view === 'first') { // narrower, and the gaze turns toward the product (not when sitting on it, or wearing it)
    perspCam.fov = clamp(perspCam.fov * f, 8, 100); perspCam.updateProjectionMatrix();
    if (f < 1 && fpState.eye) {
      const d = zoomFocus().sub(fpState.eye); if (d.lengthSq() < 0.01) return; d.normalize();
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      fpLook.yaw += wrap(Math.atan2(d.x, d.z) - fpState.yaw) * ZOOM_PULL;
      fpLook.pitch += (Math.asin(clamp(d.y, -1, 1)) - fpState.pitch) * ZOOM_PULL;
    }
    return;
  }
  const t = controlsP.target, p = perspCam.position;
  if (f < 1) { // in: close in on the product itself, which drifts to the middle as it grows, so it never slides off the edge
    { const sz = visBox(product).getSize(new V3()); controlsP.minDistance = clamp(Math.max(sz.x, sz.y, sz.z) * 3, 0.05, 0.2); } // a ring can be looked at from a few cm
    const F = zoomFocus(), d0 = p.distanceTo(F), d1 = Math.max(controlsP.minDistance, d0 * f), k = d1 / Math.max(d0, 1e-6);
    const dp = p.clone().sub(F).multiplyScalar(k), dt = t.clone().sub(F).multiplyScalar(k * 0.55); p.copy(F).add(dp); t.copy(F).add(dt);
  } else { const v = p.clone().sub(t); v.setLength(clamp(v.length() * f, controlsP.minDistance, controlsP.maxDistance)); p.copy(t).add(v); }
  controlsP.update();
}
function resetView() { fpLook.yaw = 0; fpLook.pitch = 0; fitView(); }
const fpState = { eye: null, yaw: 0, pitch: 0 }; // the first-person gaze as last drawn
function firstPerson(pose) {
  const pe = petEye(); if (pe) { const tg = visBox(product).getCenter(new V3()), d0 = tg.sub(pe).normalize(), yaw = Math.atan2(d0.x, d0.z) + fpLook.yaw, pitch = clamp(Math.asin(clamp(d0.y, -1, 1)) + fpLook.pitch, -1.45, 1.45); fpState.eye = pe.clone(); fpState.yaw = yaw; fpState.pitch = pitch; perspCam.position.copy(pe); perspCam.up.set(0, 1, 0); perspCam.lookAt(pe.clone().add(new V3(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw)))); return; } // a dog's or cat's eyes, low at the product
  const eye = human.localToWorld(pose.P.eye.clone()), P = dims();
  let look;
  const kind = S.plan && S.plan.kind, u = holder.userData;
  const desk = atDesk() && S.mode !== 'use' && surface.userData.desk;
  if (rideOn() && RIDE.t > 0.6) look = eye.clone().add(new V3(Math.sin(human.rotation.y) * 2, -0.25, Math.cos(human.rotation.y) * 2)); // walking: ahead
  else if (desk && !holder.userData.laptop) look = desk.localToWorld(desk.userData.monitor.clone()).lerp(product.localToWorld(new V3(0, P.H / 2, -P.D / 2)), 0.5); // the screen and the product beside it
  else if (kind === 'sheet' || kind === 'face') look = product.localToWorld(new V3(0, P.H / 2, 0)); // the whole sheet or screen
  else if (kind === 'palm' || kind === 'handle') look = product.localToWorld(new V3(0, P.H / 2, -P.D / 2)); // the thing in the hand
  else if (kind === 'type') look = u.laptop ? u.laptop.scr.getWorldPosition(new V3()) : u.monitor ? holder.localToWorld(u.monitor.clone()).lerp(keyboardPoint(), 0.62) : atDesk() && surface.userData.desk ? surface.userData.desk.localToWorld(surface.userData.desk.userData.monitor.clone()).lerp(keyboardPoint(), 0.62) : controlWorld(); // the screen being typed at, with the hands in view (a keyboard: the desk's monitor)
  else if (S.place === 'head') look = human.localToWorld(pose.P.eye.clone().add(new V3(0, -0.08, 1)));
  else if (S.place === 'hand') look = hands[0].g.localToWorld(new V3(0, S.A.hd.palmLen, 0));
  else if (S.A.chair === 'product' && officeDesk() && surface.userData.desk) look = surface.userData.desk.localToWorld(surface.userData.desk.userData.monitor.clone()); // the monitor
  else if (typeof carSeatIn === 'function' && carSeatIn()) look = human.localToWorld(pose.P.eye.clone().add(new V3(0, -0.24, 1))); // in a car: ahead, the road over the wheel or the cabin before the back seat
  else if (S.A.chair === 'product') look = human.localToWorld(new V3(0, S.A.lounge ? 0.25 : 0, S.A.lounge ? 0.75 : 0.45)); // down at your lap, knees and feet
  else if (S.mode === 'use' && S.E.target) look = controlWorld().lerp(S.E.target, 0.5);
  else look = product.localToWorld(new V3(0, P.H / 2, -P.D / 2));
  const d0 = look.sub(eye).normalize(); // default gaze, then the viewer's drag on top
  const yaw = Math.atan2(d0.x, d0.z) + fpLook.yaw, pitch = clamp(Math.asin(clamp(d0.y, -1, 1)) * (S.place === 'hand' ? 1 : 0.85) + fpLook.pitch, -1.45, 1.45); // eyes drop more than the head
  fpState.eye = eye.clone(); fpState.yaw = yaw; fpState.pitch = pitch;
  perspCam.position.copy(eye);
  perspCam.up.set(0, 1, 0);
  perspCam.lookAt(eye.clone().add(new V3(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw))));
}

/* ---------- labels, guide lines, scale bar ---------- */
/* the product's W, D and H drawn on it as dimension lines, each with a handle at its end: drag the handle and the size follows (through the size sliders, so their limits hold) */
const DD = { drag: null, tip: '', spot: {} };
function ownBox(o, inv) { // the bounds of an object in its own turned frame (inv: world to that frame), what is drawn only: hidden spouts and markers left out
  const b = new THREE.Box3(), t = new THREE.Box3(), m = new THREE.Matrix4(); o.updateWorldMatrix(true, true);
  o.traverseVisible((q) => { if (!q.geometry) return; if (q.isInstancedMesh) { if (!q.boundingBox) q.computeBoundingBox(); t.copy(q.boundingBox); } else { if (!q.geometry.boundingBox) q.geometry.computeBoundingBox(); t.copy(q.geometry.boundingBox); } if (!t.isEmpty()) b.union(t.applyMatrix4(m.multiplyMatrices(inv, q.matrixWorld))); });
  return b; }
/* the box the W, D, H lines are drawn round, made as long as the numbers say: a strap, a stand, a cord, a pool of light or a seat's back is drawn but not in the size, so where the drawn box and a size differ, that side is the size's own (where the product stands), or its length in the middle of what is drawn. True when the product lies with its W along the depth (a hammer in the hand) */
function dimFit(b, inv) {
  const P = dims(), z = b.getSize(new V3()), far = (a, q) => Math.abs(a - q) > Math.max(0.012, q * 0.12), bad = (a, q) => Math.abs(a - q) / Math.max(q, 0.02);
  const swap = bad(z.x, P.D) < 0.2 && bad(z.z, P.W) < 0.2 && bad(z.x, P.W) > 0.35 && bad(z.z, P.D) > 0.35, o = product.getWorldPosition(new V3()).applyMatrix4(inv), W = swap ? P.D : P.W, D = swap ? P.W : P.D;
  for (const [k, n, lo] of [['x', W, o.x - W / 2], ['y', P.H, o.y], ['z', D, o.z - D]]) {
    if (!far(z[k], n)) continue;
    const over = Math.min(b.max[k], lo + n) - Math.max(b.min[k], lo);
    if (over >= 0.7 * Math.min(n, z[k])) { b.min[k] = lo; b.max[k] = lo + n; } else if (z[k] > n) { const m = (b.min[k] + b.max[k]) / 2; b.min[k] = m - n / 2; b.max[k] = m + n / 2; }
  }
  return swap;
}
function dimDrag(proj0, w, h, placed = [], safe = null) { // placed: the boxes already taken on screen; the numbers keep clear of them and add their own, so the tags keep clear of the numbers
  const svg = $('dimDrag');
  const on = S.guides && S.view !== 'first' && S.source === 'box' && !sizeUnit() && product.visible && !meas.on && !(typeof ONE !== 'undefined' && ONE.on) && !['ballfield', 'pitch', 'track', 'rink'].includes(S.look);
  if (!on) { if (svg.childNodes.length) svg.replaceChildren(); svg.classList.remove('on-w', 'on-d', 'on-h'); return; }
  const q0 = product.getWorldQuaternion(new THREE.Quaternion()), turned = 2 * Math.acos(Math.min(1, Math.abs(q0.w))) > 0.01, rot = new THREE.Matrix4().makeRotationFromQuaternion(q0), inv = rot.clone().invert(); // a product turned in the hand (a brush held level): its lines turn with it, so W, D and H stay on their own sides
  const proj = turned ? (v) => proj0(v.clone().applyMatrix4(rot)) : proj0;
  const b = ownBox(product, inv); if (b.isEmpty()) { svg.replaceChildren(); return; }
  const swap = dimFit(b, inv);
  const c = b.getCenter(new V3()), z = b.getSize(new V3()), cp = turned ? cam.position.clone().applyMatrix4(inv) : cam.position, mx = Math.max(z.x, z.y, z.z), off = clamp(mx * 0.12, 0.006, 0.35);
  const sx = cp.x >= c.x ? 1 : -1, sz = cp.z >= c.z ? 1 : -1, xs = sx > 0 ? b.max.x : b.min.x, xo = sx > 0 ? b.min.x : b.max.x, zs = sz > 0 ? b.max.z : b.min.z, y0 = b.min.y;
  const dims = [ // [key, slider, from, to (the handle's end), the box corners the extension lines leave from]
    ['w', 'rW', new V3(b.min.x, y0, zs + sz * off), new V3(b.max.x, y0, zs + sz * off), [new V3(b.min.x, y0, zs), new V3(b.max.x, y0, zs)]],
    ['d', 'rD', new V3(xs + sx * off, y0, zs), new V3(xs + sx * off, y0, zs - sz * z.z), [new V3(xs, y0, zs), new V3(xs, y0, zs - sz * z.z)]],
    ['h', 'rH', new V3(xo - sx * off, b.min.y, zs), new V3(xo - sx * off, b.max.y, zs), [new V3(xo, b.min.y, zs), new V3(xo, b.max.y, zs)]],
  ];
  if (swap) { const w = dims[0], d = dims[1]; [w[2], w[3], w[4], d[2], d[3], d[4]] = [d[2], d[3], d[4], w[2], w[3], w[4]]; }
  const fmt = (mm) => `${Math.round(mm)} mm`, f1 = (n) => n.toFixed(1);
  let out = '';
  for (const [k, id, A, B, ex] of dims) {
    const el = $(id), a = proj(A), q = proj(B); if (!a.ok || !q.ok) continue;
    const dx = q.x - a.x, dy = q.y - a.y, L = Math.hypot(dx, dy); if (L < 14) continue; // seen end-on: no line
    const nx = -dy / L, ny = dx / L, t = 4;
    for (let i = 0; i < 2; i++) { const e = proj(ex[i]), p = i ? q : a; if (e.ok) out += `<line class="ext" x1="${f1(e.x)}" y1="${f1(e.y)}" x2="${f1(p.x)}" y2="${f1(p.y)}"/>`; }
    out += `<line class="${k}" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(q.x)}" y2="${f1(q.y)}"/><line class="${k}" x1="${f1(a.x - nx * t)}" y1="${f1(a.y - ny * t)}" x2="${f1(a.x + nx * t)}" y2="${f1(a.y + ny * t)}"/>`;
    const mm = Math.round(S[k] * (S.scale || 1)), mid = { x: (a.x + q.x) / 2, y: (a.y + q.y) / 2 }, pc = proj(c), sgn = (mid.x - pc.x) * nx + (mid.y - pc.y) * ny >= 0 ? 1 : -1; // the number on the line's outer side
    const tx = fmt(mm), tw2 = tx.length * 3.4 + 2, spots = [[0.5, sgn], [0.35, sgn], [0.65, sgn], [0.2, sgn], [0.8, sgn], [0.5, -sgn], [0.35, -sgn], [0.65, -sgn], [0.5, sgn, 26], [0.5, -sgn, 26]]; // the number: at its line's middle, or along it, or on its other side, wherever nothing is in the way
    const boxAt = ([u, sd, far]) => { const e = far || 7 + Math.abs(nx) * (tw2 - 2) * 0.9 * Math.min(1, Math.abs(nx) * 1.4) + Math.abs(ny) * 5, x = a.x + dx * u + nx * sd * e, y = a.y + dy * u + ny * sd * e; return { x, y, x0: x - tw2, x1: x + tw2, y0: y - 7, y1: y + 7 }; };
    const cost = (r) => placed.filter((p) => r.x0 < p.x1 + 3 && r.x1 > p.x0 - 3 && r.y0 < p.y1 + 2 && r.y1 > p.y0 - 2).length * 8 + (r.x0 < 4 || r.x1 > w - 4 || (safe && (r.y0 < safe.y0 || r.y1 > safe.y1 + 4)) ? 5 : 0);
    const was = DD.spot[k], order = was ? [was, ...Array(spots.length).keys()] : [...spots.keys()]; let nb = null, nc = 1e9; for (const i of order) { const r = boxAt(spots[i]), c = cost(r); if (c < nc) { nc = c; nb = r; DD.spot[k] = i; } if (!c) break; }
    placed.push(nb);
    out += `<text class="${k}" x="${f1(nb.x)}" y="${f1(nb.y)}" text-anchor="middle" dominant-baseline="middle">${fmt(mm)}</text>`;
    if (el && !el.disabled) out += `<circle class="hit" data-k="${k}" cx="${f1(q.x)}" cy="${f1(q.y)}" r="14"/><circle class="hd${DD.drag && DD.drag.k === k ? ' act' : ''}" data-k="${k}" cx="${f1(q.x)}" cy="${f1(q.y)}" r="4"/>`;
    else out += `<line class="${k}" x1="${f1(q.x - nx * t)}" y1="${f1(q.y - ny * t)}" x2="${f1(q.x + nx * t)}" y2="${f1(q.y + ny * t)}"/>`;
    if (DD.drag && DD.drag.k === k) { DD.drag.ax = a; DD.drag.qx = q; if (DD.tip) { const tw = DD.tip.length * 7 + 12; out += `<rect class="tipbg" x="${f1(q.x + 12)}" y="${f1(q.y - 24)}" width="${tw}" height="18" rx="4"/><text class="tip" x="${f1(q.x + 18)}" y="${f1(q.y - 15)}" dominant-baseline="middle">${DD.tip}</text>`; } }
  }
  svg.innerHTML = out; svg.classList.toggle('on-w', DD.drag?.k === 'w'); svg.classList.toggle('on-d', DD.drag?.k === 'd'); svg.classList.toggle('on-h', DD.drag?.k === 'h');
}
$('dimDrag').addEventListener('pointerdown', (e) => {
  const k = e.target.dataset && e.target.dataset.k; if (!k) return;
  e.preventDefault(); e.stopPropagation();
  const id = { w: 'rW', d: 'rD', h: 'rH' }[k], el = $(id), svg = $('dimDrag'), hd = svg.querySelector(`.hd[data-k="${k}"]`), ln = svg.querySelector(`line.${k}`);
  if (!el || !hd || !ln) return;
  const a = { x: +ln.getAttribute('x1'), y: +ln.getAttribute('y1') }, q = { x: +hd.getAttribute('cx'), y: +hd.getAttribute('cy') }, len = Math.hypot(q.x - a.x, q.y - a.y);
  DD.drag = { k, el, x0: e.clientX, y0: e.clientY, ux: (q.x - a.x) / len, uy: (q.y - a.y) / len, len, v0: +el.value };
  try { e.target.setPointerCapture(e.pointerId); } catch {}
  const move = (ev) => { const D = DD.drag; if (!D) return; const t = (ev.clientX - D.x0) * D.ux + (ev.clientY - D.y0) * D.uy, want = Math.round(D.v0 * Math.max(0.02, (D.len + (D.k === 'h' ? 1 : 2) * t) / D.len));
    D.el.value = want; D.el.dispatchEvent(new Event('input', { bubbles: true })); const got = +D.el.value, sc = S.scale || 1, len = (v) => `${Math.round(v * sc)} mm`;
    DD.tip = want < got - 0.5 ? L(`최소 ${len(got)}`, `Minimum ${len(got)}`) : want > got + 0.5 ? L(`최대 ${len(got)}`, `Maximum ${len(got)}`) : ''; };
  const up = () => { DD.drag = null; DD.tip = ''; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
});

function updateOverlay(pose) {
  const w = stage.clientWidth, h = stage.clientHeight;
  const proj = (v) => { const q = v.clone().project(cam); return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h, ok: q.z > -1 && q.z < 1 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05 }; };
  const put = (el, v, show, anchor) => {
    if (!show) { el.hidden = true; return; }
    const s = proj(v);
    el.hidden = !s.ok;
    if (s.ok) el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) ${anchor}`;
  };
  const P = dims(), A = S.A;
  // labels stand off what they name, outside the product (and the hand holding it), each joined to its point by a thin line
  const ins = overlayInsets(), safe = { x0: 6, y0: ins.top - (S.guides ? 22 : 0), x1: w - 62, y1: h - ins.bot - 4 }, placed = [], leaders = [];
  { const sr = stage.getBoundingClientRect(); for (const id of ['btnInfo', 'btnFull', 'btnPlay', 'btnTurn', 'viewReset', 'zoomIn', 'zoomOut']) { const e = $(id); if (!e || !e.offsetParent) continue; const b = e.getBoundingClientRect(); if (b.width) placed.push({ x0: b.left - sr.left, y0: b.top - sr.top, x1: b.right - sr.left, y1: b.bottom - sr.top }); } } // the corner buttons: no tag over them
  const scrBox = (b) => { if (!b || b.isEmpty()) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const q = new V3(x, y, z).project(cam); if (q.z > 1 || q.z < -1) continue; n++; const sx = ((q.x + 1) / 2) * w, sy = ((1 - q.y) / 2) * h; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } return n ? { x0, y0, x1, y1 } : null; };
  const uni = (a, b) => (!a ? b : !b ? a : { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
  const held = S.place === 'hand' && S.view !== 'first';
  const prodR = uni(scrBox(visBox(product)), held ? scrBox(new THREE.Box3().setFromObject(hands[0].g)) : null);
  const hit = (a, b, m = 4) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
  const segHit = (r, s) => { // a label against a limb drawn on screen (a thick segment)
    const cx = clamp(s.ax, r.x0, r.x1), cy = clamp(s.ay, r.y0, r.y1), dx = s.bx - s.ax, dy = s.by - s.ay, L2 = dx * dx + dy * dy || 1;
    for (const [px, py] of [[cx, cy], [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2], [r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]]) { const t = clamp(((px - s.ax) * dx + (py - s.ay) * dy) / L2, 0, 1); if (Math.hypot(s.ax + t * dx - px, s.ay + t * dy - py) < s.r) return true; }
    return false;
  };
  const blocks = [scrBox(visBox(human)), prodR, S.place !== 'wall' && S.place !== 'vanity' && surface.children.length && !S.supOff ? scrBox(new THREE.Box3().setFromObject(surface)) : null].filter(Boolean); // the person, the product and what it stands on: tags kept off all of them (not a wall, nor the bathroom's wall of ledge and cabinet: it fills the view, so a tag beside it would go round to the top)
  const allB = blocks.reduce((a, b) => uni(a, b), null);
  const lines = S.guides && (S.view === 'front' || S.view === 'side');
  const Lm = S.E.land, base = human.position, pre = S.A.seated ? L('앉은 ', 'seated ') : '';
  const stY = stepH() + trayLift(), rows = [['g-eye', Lm.eyeY + stY, `${pre}${L('눈', 'eye')} ${mmi(Lm.eyeY + stY)}`], ['g-sh', Lm.shY + stY, `${L('어깨', 'shoulder')} ${mmi(Lm.shY + stY)}`], ['g-el', Lm.elY + stY, `${L('팔꿈치', 'elbow')} ${mmi(Lm.elY + stY)}`]]; // on a step: from the floor
  { const A = S.A, ft = seatFootH(A); $('g-seat').hidden = $('g-foot').hidden = true; // seated: the seat's height, and the footrest's (a wheelchair's own, or the one a too-high chair needs)
    if (A.seated && (A.chair === 'wheel' || A.chair === 'prop')) { rows.push(['g-seat', A.seatTop, `${L('좌석', 'seat')} ${mmi(A.seatTop)}`]); if (ft > 0.01) rows.push(['g-foot', ft, `${A.chair === 'wheel' ? L('발받침', 'footrest') : L('필요한 발받침', 'footrest needed')} ${mmi(ft)}`]); } }
  if (S.mode === 'use' && S.place !== 'hand' && hasControls() && !lookOnly() && !(S.source === 'box' && S.look === 'armrest') && !noMark()) rows.push(['g-tg', controlWorld().y, `${tgLabel()} ${mmi(controlWorld().y)}`]); // no control line for something only looked at
  else $('g-tg').hidden = true;
  for (const [id, y, label] of rows) {
    const el = $(id);
    if (!lines || (id !== 'g-tg' && personVis() === 'off')) { el.hidden = true; continue; }
    const s = proj(id === 'g-tg' ? new V3(0, y, 0) : new V3(base.x, y, base.z));
    el.hidden = false;
    el.style.transform = `translateY(${s.y.toFixed(1)}px)`;
    if (el.firstChild.textContent !== label) el.firstChild.textContent = label;
  }
  if (lines) { const sr = stage.getBoundingClientRect(); for (const id of ['g-eye', 'g-sh', 'g-el', 'g-seat', 'g-foot', 'g-tg']) { const t = $(id); if (t.hidden || !t.firstChild || !t.firstChild.getBoundingClientRect) continue; const b = t.firstChild.getBoundingClientRect(); if (b.width) placed.push({ x0: b.left - sr.left, y0: b.top - sr.top, x1: b.right - sr.left, y1: b.bottom - sr.top }); } } // the guide lines' own words: tags keep off them
  if (EYEL.visible && S.view !== 'first') for (const q of EYEL.children) { if (!q.isSprite || !q.userData.h) continue; const m = proj(q.position), px = w < 500 ? 16 : 18, wd = px * q.userData.ar, x0 = m.x - q.center.x * wd; if (m.ok) placed.push({ x0, y0: m.y - px / 2, x1: x0 + wd, y1: m.y + px / 2 }); } // the eye heights of the people compared: tags keep off them too
  dimDrag(proj, w, h, placed, safe); // the size lines first: the tags find their places round the numbers
  const callout = (el, v, show, prefs, avoid, segs = [], cls = '', lift = 0) => { // prefs: which sides to try, in order; avoid: the screen box to keep clear of
    if (!show) { el.hidden = true; return; }
    const a = proj(v); if (!a.ok) { el.hidden = true; return; }
    el.hidden = false;
    const tw = el.offsetWidth, th = el.offsetHeight, gap = 12, reach = 22, ob = avoid || { x0: a.x, y0: a.y, x1: a.x, y1: a.y };
    const yU = Math.min(a.y - reach, ob.y0 - gap) - th - lift, yD = Math.max(a.y + reach, ob.y1 + gap) + lift, xR = Math.max(a.x + reach, ob.x1 + gap), xL = Math.min(a.x - reach, ob.x0 - gap) - tw;
    const at = { ur: [xR, yU], ul: [xL, yU], dr: [xR, yD], dl: [xL, yD], up: [a.x - tw / 2, Math.min(a.y - reach, ob.y0 - gap) - th - lift], down: [a.x - tw / 2, Math.max(a.y + reach, ob.y1 + gap) + lift], right: [Math.max(a.x + reach, ob.x1 + gap), a.y - th / 2 - lift], left: [Math.min(a.x - reach, ob.x0 - gap) - tw, a.y - th / 2 - lift] };
    let best = null;
    const DIAG = { up: ['ur', 'ul'], right: ['ur', 'dr'], left: ['ul', 'dl'], down: ['dr', 'dl'] }, order = [...new Set([...prefs.flatMap((sd) => DIAG[sd]), ...prefs])]; // off a corner first, so each leader runs on a slant
    const spots = order.map((sd) => at[sd]);
    if (allB) spots.push(...(prefs[0] === 'left' ? [[allB.x0 - gap - tw, a.y - th / 2 - lift], [allB.x1 + gap, a.y - th / 2 - lift]] : [[allB.x1 + gap, a.y - th / 2 - lift], [allB.x0 - gap - tw, a.y - th / 2 - lift]]),[a.x - tw / 2, allB.y0 - gap - th - lift], [allB.x1 + gap, allB.y0 - th], [allB.x0 - gap - tw, allB.y0 - th], [a.x - tw / 2, allB.y1 + gap + lift]); // then clear of everything: beside it all, over it all
    const score = ([sx, sy]) => { const x = clamp(sx, safe.x0, Math.max(safe.x0, safe.x1 - tw)), y = clamp(sy, safe.y0, Math.max(safe.y0, safe.y1 - th)), r = { x0: x, y0: y, x1: x + tw, y1: y + th };
      return { r, bad: (avoid && hit(r, avoid, 2) ? 4 : 0) + blocks.filter((q) => q !== avoid && hit(r, q, 2)).length * 3 + placed.filter((q) => hit(r, q)).length * 8 /* over another tag: unreadable, the worst */ + segs.filter((sg) => segHit(r, sg)).length * 2 }; };
    const prev = el._spot; // the spot it had last frame: tried first and kept while it is clear, so a tag never flickers between two equal places
    const order2 = spots.map((_, i) => i); if (prev != null && prev < spots.length) order2.unshift(...order2.splice(prev, 1));
    let bi = -1;
    for (const i of order2) { const c = score(spots[i]); if (!best || c.bad < best.bad) { best = c; bi = i; } if (!c.bad) break; }
    const far = (r) => Math.hypot(clamp(a.x, r.x0, r.x1) - a.x, clamp(a.y, r.y0, r.y1) - a.y); // how long the leader would be
    if (best.bad >= 8) for (const q of placed.slice()) for (const sp of [[q.x1 + 8, q.y0], [q.x0 - 8 - tw, q.y0], [q.x0, q.y1 + 6], [q.x1 - tw, q.y1 + 6], [q.x0, q.y0 - th - 6]]) { const c = score(sp); if (c.bad < best.bad) { best = c; bi = -1; } } // over another tag still: beside it instead
    if (best.bad >= 8 || far(best.r) > Math.min(w, h) * 0.42) { // no usual place is clear, or only one far off: the nearest free place on the whole view, kept while it stays about as good
      const cost = (c) => c.bad + far(c.r) / 40, od = el._free; let bc = cost(best); if (od) { const c = score([a.x + od[0], a.y + od[1]]), k = cost(c) - 1; if (k < bc) { bc = k; best = c; bi = -1; } }
      for (let y = safe.y0; y <= safe.y1 - th; y += 10) for (let x = safe.x0; x <= safe.x1 - tw; x += 14) { const c = score([x, y]), k = cost(c); if (k < bc) { bc = k; best = c; bi = -1; } }
      el._free = [best.r.x0 - a.x, best.r.y0 - a.y]; } else el._free = null;
    el._spot = bi >= 0 ? bi : null;
    const r = best.r; placed.push(r);
    el.style.transform = `translate(${r.x0.toFixed(1)}px, ${r.y0.toFixed(1)}px)`;
    const nx = clamp(a.x, r.x0, r.x1), ny = clamp(a.y, r.y0, r.y1);
    if (Math.hypot(nx - a.x, ny - a.y) > 7) leaders.push(`<g class="${cls}"><line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="2.4"/></g>`);
  };
  const headTop = human.localToWorld(pose.P.headCenter.clone().add(new V3(0, A.headH * 0.62, 0)));
  const ru = rowUnits() && S.row.length > 1 ? S.row : null, ro = ru ? rowOffsets() : null;
  const prRow = !!ru && (rowProp() || cmpOn()), stk = prRow && stacked(); // mockups: each one's tag over the row, left to right a level higher each so neighbours never overlap; the overall tag over them all
  let boxes = null, allTop = 0;
  if (prRow) { boxes = {}; for (const c of holder.children) if (c.userData.unit) boxes[c.userData.unit] = new THREE.Box3().setFromObject(c); boxes[cmpOn() ? ru[rowMain()].n : 'A'] = mainBox(); allTop = Math.max(...Object.values(boxes).map((b) => b.max.y)) + 0.012; } // world boxes, so a row hung on a wall is tagged above it too
  const topOf = (b) => new V3((b.min.x + b.max.x) / 2, allTop, (b.min.z + b.max.z) / 2);
  const prodAt = prRow ? topOf(Object.values(boxes).reduce((a, b) => a.union(b), new THREE.Box3())) : ru ? product.localToWorld(new V3((((rowSpan().right - rowSpan().left) / 2) / 1000) * S.scale, (Math.max(...ru.map((u) => u.h)) / 1000) * S.scale, -P.D / 2)) : (() => { const b = visBox(product); return new V3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2); })(); // the top of what is actually there (laid flat, tilted or turned, its own top may face elsewhere)
  callout($('t-prod'), prodAt, S.guides, ['up', 'right', 'left', 'down'], prodR, [], '', prRow ? ru.length * 24 : 0);
  for (let i = 0; i < 8; i++) { // each unit's name and size: on a chest's front just under its top; over a mockup
    const el = $(`t-u${i}`), u = ru && ru[i], ud = u ? (roundBase() ? u.w : u.d) : 0, bx = prRow && u && boxes[u.n];
    el.classList.toggle('cur', !!u && cmpOn() && i === rowMain()); if (u) el.textContent = `${u.n} ${mmi((u.w / 1000) * S.scale)}×${mmi((ud / 1000) * S.scale)}×${mmi((u.h / 1000) * S.scale)}`;
    if (stk) { put(el, bx ? new V3(bx.max.x + 0.01, (bx.min.y + bx.max.y) / 2, bx.max.z) : new V3(), !!bx && S.guides && S.view !== 'top', 'translate(6px, -50%)'); continue; } // stacked boxes: each one's tag beside it
    put(el, bx ? topOf(bx) : u ? product.localToWorld(new V3((ro[i] / 1000) * S.scale, (u.h / 1000 - 0.07) * S.scale, 0.01)) : new V3(), !!u && (!prRow || !!bx) && S.guides && S.view !== 'top', prRow ? `translate(-50%, calc(-100% - ${i * 24}px))` : 'translate(-50%, -50%)');
  }
  const handTag = S.place === 'hand', wr = pose.arms[0].wr, el0 = pose.arms[0].el, armS = (() => { const a = proj(human.localToWorld(wr.clone())), b = proj(human.localToWorld(el0.clone())); return { ax: a.x, ay: a.y, bx: b.x, by: b.y, r: 22 }; })();
  callout($('t-tg'), handTag ? hands[0].g.localToWorld(new V3(0, 0, 0)) : controlWorld(), S.guides && S.view !== 'top' && S.view !== 'first' && S.place !== 'back' && !lookOnly() && !(S.source === 'box' && S.look === 'armrest') && !noMark() && (handTag || S.mode === 'use'), handTag ? ['down', 'left', 'right', 'up'] : ['right', 'left', 'up', 'down'], handTag ? prodR : uni(prodR, scrBox(new THREE.Box3().setFromObject(hands[0].g))), handTag ? [armS] : [], 'tg');
  { const pl = S.place, on = ['table', 'desk', 'counter', 'vanity', 'plinth'].includes(pl) && !S.supOff && S.guides && S.view !== 'top' && S.view !== 'first' && !atDesk(); // what it stands on: its height, pointed at on its front just under the top
    let at = new V3();
    if (on) { let ay; const h = pl === 'plinth' ? plinthSize().h : SURF[pl], fz = pl === 'plinth' ? Math.max(0, plinthSize().d / 2 - P.D / 2) : EDGE; ay = pl === 'plinth' ? h * 0.75 : h - 0.03; at = product.parent.localToWorld(new V3(product.position.x, ay, product.position.z + fz)); if (pl === 'vanity') { const hx = product.parent.worldToLocal(human.getWorldPosition(new V3())).x, dx = hx > product.position.x ? -0.3 : 0.3; at = product.parent.localToWorld(new V3(product.position.x + dx, h, product.position.z + fz - 0.04)); } // the ledge: its top, off to the side away from the person, clear of the tap in front // a plinth's tag a quarter of the way down its face, clear of the product's own tag
      if (pl === 'plinth') { const ps = plinthSize(), cz = product.position.z + fz - ps.d / 2, cp = cam.position, cands = [[0, fz, 0, 1], [ps.w / 2, cz - product.position.z, 1, 0], [-ps.w / 2, cz - product.position.z, -1, 0]].map(([dx, dz, nx, nz]) => { const p = product.parent.localToWorld(new V3(product.position.x + dx, ay, product.position.z + dz)), n = product.parent.localToWorld(new V3(product.position.x + dx + nx, ay, product.position.z + dz + nz)).sub(p); return [p, n.dot(cp.clone().sub(p).normalize())]; }); at = cands.sort((a, b) => b[1] - a[1])[0][0]; } // on whichever of its faces looks most toward the camera, so the leader stays short and crosses nothing
      $('t-sup').textContent = L(`${SURF_NAME[pl] ? SURF_NAME[pl][0] : pl === 'vanity' ? '젠다이' : ''} 높이 ${mmi(h)}`, `${SURF_NAME[pl] ? SURF_NAME[pl][1][0].toUpperCase() + SURF_NAME[pl][1].slice(1) : 'Ledge'} ${mmi(h)} mm high`); }
    const hb = scrBox(visBox(human)), sx = on ? proj(at).x : 0, away = hb && on && sx > (hb.x0 + hb.x1) / 2; // off to the side away from the person, so the leader never crosses the body
    { const el = $('t-sup'); if (el._pl !== pl) { el._pl = pl; el._spot = null; } } // a new support: its tag looks for its place afresh, not where the last one's sat
    { const el = $('t-dist'), u = distLine.userData, dOn = S.guides && distLine.visible && !!u && u.d != null; if (dOn) el.textContent = L(`거리 ${mmi(u.d)}mm`, `${mmi(u.d)} mm away`); callout(el, dOn ? u.at : new V3(), dOn, ['down', 'right', 'left', 'up'], prodR); } // with a leader, kept clear of the other tags // the distance drawn on the floor: how far, in cm, beside its line
    callout($('t-sup'), at, on, pl === 'vanity' ? (away ? ['right', 'down', 'left', 'up'] : ['left', 'down', 'right', 'up']) : away ? ['right', 'left', 'down', 'up'] : ['left', 'right', 'down', 'up'], pl === 'vanity' ? null : prodR); } // the ledge's point is beside the product, not under it: nothing to keep clear of there // off to the side with a leader, like the other tags
  { const el = $('t-kit'), k = KIT_TAG || bootTag(), on = !!k && S.guides && S.view !== 'first'; if (k) { el.textContent = k.t; el.className = `tag kit ${k.lvl}`; } callout(el, k ? k.at : new V3(), on, ['right', 'left', 'up', 'down'], prodR); } // in a kitchen: the tightest clearance, by its line
  void headTop; // the person's tag points at the top of a shoulder, not the air over the head: the shoulder on screen away from the product, the tag off to that side, so its leader never crosses the body
  const shs = [0, 1].map((i) => R.arms[i].sh.getWorldPosition(new V3()).add(new V3(0, R.arms[i].sh.scale.y * 0.8, 0))), shx = shs.map((v) => proj(v).x), px = prodR ? (prodR.x0 + prodR.x1) / 2 : w / 2;
  const dfar = Math.abs(shx[0] - px) - Math.abs(shx[1] - px), far = Math.abs(dfar) < 24 && updateOverlay._far != null ? updateOverlay._far : dfar > 0 ? 0 : 1, side = shx[far] < shx[1 - far] ? 'left' : 'right';
  updateOverlay._far = far; const tiny = proj(new V3(0, 0, 0).applyMatrix4(human.matrixWorld)).y - proj(headTop).y < 46; callout($('t-human'), tiny ? new V3().setFromMatrixPosition(human.matrixWorld) : shs[far], S.guides && S.view !== 'first' && personVis() !== 'off', tiny /* a dot beside a plane: from under the feet, or the line would hide the whole person */ ? ['down', 'left', 'right'] : side === 'left' ? ['left', 'up', 'right'] : ['right', 'up', 'left'], S.place === 'head' ? prodR : null);
  $('leaderSvg').innerHTML = leaders.join('');
  if (meas.on) drawMeasure();
  const sb = $('scalebar');
  if (isTrueScale() && !ONE.on) { // at 1:1 the screen itself is the scale
    const ppm = (h * orthoCam.zoom) / (orthoCam.top - orthoCam.bottom);
    let len = 0.05;
    for (const o of [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2]) if (o * ppm <= 140) len = o;
    sb.hidden = false;
    $('scalebarI').style.width = `${Math.round(len * ppm)}px`;
    $('scalebarT').textContent = len >= 1 ? `${len} m` : `${Math.round(len * 1000)} mm`;
  } else sb.hidden = true;
}

/* ---------- motion ---------- */
const flows = () => S.mode === 'use' && S.place !== 'hand' && (isDispense() || furn() === 'sink'); // water or coffee runs after the reach
/* 동작 보기 switches: act and hold, then back to the resting pose */
function rest() {
  Object.assign(anim, { played: false, phase: 'idle', t: 0, reach: 1, pour: 0, fill: 0, open: 0, drink: 0 }); RIDE.t = null; RIDE.w = 0;
  if (liftTop() && S.lift) { S.lift = 0; anim.lift = 0; setLift(holder, 0); }
  refresh(S.source === 'box' && S.look === 'ladder' ? { rebuild: true } : undefined);
}
function syncPlay() {
  const b = $('btnPlay'), on = anim.played;
  icoBtn(b, on ? 'rest' : 'play', on ? '기본 자세로' : '동작 보기', on ? 'Back to rest' : 'Play'); b.setAttribute('aria-pressed', String(on));
}
function play() {
  anim.played = true; syncPlay();
  if (holder.userData.toiletLid) return; // a toilet: Play only lifts the lid
  if (S.source === 'box' && S.look === 'ladder' && S.mode === 'use') refresh({ rebuild: true }); // a ladder: Play steps up onto it
  if (S.source === 'box' && S.look === 'umbrellaL') refresh(); // a long umbrella: taken up by its crook's straight to open it
  if (foldKind()) { refresh({ rebuild: true }); Object.assign(anim, { phase: 'unfold', t: 0, open: 0, reach: 1 }); return; } // a foldable opens in the hands
  RIDE.t = null; RIDE.w = 0; if (elevCan()) { RIDE.t = 0; RIDE.door = 0; refresh(); if (reduceMotion) { anim.phase = 'idle'; anim.reach = 0; return; } }
  if (reduceMotion) { anim.reach = 1; anim.pour = 0; anim.fill = isDispense() ? 0.85 : 0; anim.open = (S.plan && (S.plan.kind === 'pull' || S.plan.kind === 'bookTurn')) || bookInHand() ? 1 : 0; anim.lift = S.lift; setLift(holder, anim.lift); return; }
  if (S.source === 'box' && S.look === 'washer' && S.style === 'top' && dv('wact') === 'load' && S.mode === 'use' && holder.userData.canopy) { refresh(); Object.assign(anim, { phase: 'wait', t: 0, reach: 0, pour: 0 }); return; } // a top loader: the lid lifts first, then the arms go in
  if (liftTop() && S.mode === 'use') { // show the lift-up: top goes up, then the hand reaches it
    if (!S.lift) { S.lift = 1; refresh(); }
    anim.lift = 0; setLift(holder, 0);
    Object.assign(anim, { phase: 'wait', t: 0, reach: 0, pour: 0 });
    return;
  }
  Object.assign(anim, { played: true, phase: 'reach', t: 0, reach: 0, pour: 0, fill: 0, open: 0, drink: 0, wave: 0, dry: 0, sweep: 0, sweepB: 0, show: 0, osc: 0, insp: 0, inspT: 0 });
}
function liftMoved() { if (!reduceMotion) Object.assign(anim, { phase: 'wait', t: 0, reach: 0 }); } // the hand waits for the top to move
function stepAnim(dt) {
  if (holder.userData.lift) {
    const d = S.lift - anim.lift;
    if (Math.abs(d) > 1e-4) { anim.lift = reduceMotion ? S.lift : anim.lift + clamp(d, -dt / 1.1, dt / 1.1); setLift(holder, anim.lift); }
  }
  if (anim.phase === 'idle') return;
  anim.t += dt;
  if (anim.phase === 'wait') { if (Math.abs(S.lift - anim.lift) < 1e-3 && !(holder.userData.canopy && S.look === 'washer' && holder.userData.canopy.a < 1)) { anim.phase = 'reach'; anim.t = 0; } return; }
  if (anim.phase === 'unfold') { anim.open = reduceMotion ? 1 : Math.min(1, anim.t / (bookInHand() ? 2.6 : 1.3)); if (anim.open >= 1) anim.phase = 'idle'; return; }
  if (anim.phase === 'reach') {
    const k = clamp(anim.t / 0.9, 0, 1);
    anim.reach = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    if (k >= 1) { queueGhostCheck(2); anim.phase = rideOn() ? 'ride' : bookInHand() && S.mode === 'use' ? 'unfold' : flows() ? 'pour' : S.plan && S.plan.kind === 'type' ? 'type' : (S.plan && (S.plan.kind === 'pull' || S.plan.kind === 'bookTurn' || (S.plan.kind === 'bar' && holder.userData.door))) || (holder.userData.door && holder.userData.door.auto) ? 'pull' : drinking() ? 'drink' : drying() ? 'dry' : showing() ? 'show' : waving() ? 'wave' : inspecting() ? 'inspect' : 'idle'; anim.t = 0; } // after reaching: water runs, the fingers type, the drawer comes out, the cup goes to the lips, or the light stick is waved
  } else if (anim.phase === 'ride') { // into the elevator: rideStep moves the person and the doors
  } else if (anim.phase === 'pour') {
    anim.pour = clamp(anim.t / 0.25, 0, 1);
    if (isDispense()) anim.fill = clamp(anim.t / 1.9, 0, 1) * 0.85;
    if (anim.t > 1.9) { anim.phase = 'drain'; anim.t = 0; }
  } else if (anim.phase === 'rest') { // a moment at the table, then back against the sofa
    const k = clamp((anim.t - 1.4) / 0.9, 0, 1);
    anim.reach = 1 - k * k * (3 - 2 * k);
    if (k >= 1) { anim.phase = 'idle'; anim.reach = 1; }
  } else if (anim.phase === 'drink') { // up to the lips, a sip, and back down
    const t = anim.t, e = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    anim.drink = t < 1.1 ? e(t / 1.1) : t < 2.1 ? 1 : 1 - e((t - 2.1) / 0.9);
    if (t >= 3) { anim.phase = 'idle'; anim.drink = 0; }
  } else if (anim.phase === 'inspect') { // a thing held with nothing of its own to do: lifted a little toward the eyes, turned one way and the other to look it over, then back down
    const t = anim.t, T = 3.6, e = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    anim.insp = t < 0.8 ? e(t / 0.8) : t < T - 0.8 ? 1 : 1 - e((t - (T - 0.8)) / 0.8); anim.inspT = Math.sin((t - 0.6) * Math.PI * 0.85) * Math.min(1, Math.max(0, (t - 0.6) / 0.4)) * Math.min(1, Math.max(0, (T - 0.8 - t) / 0.4));
    anim.inspS = Math.sin((t - 0.8) * 2 * Math.PI * 1.2) * Math.min(1, Math.max(0, (t - 0.8) / 0.3)) * Math.min(1, Math.max(0, (T - 0.8 - t) / 0.3));
    if (t >= T) { anim.phase = 'idle'; anim.insp = 0; anim.inspT = 0; }
  } else if (anim.phase === 'show') { // a mic to the lips, a trophy shown at the chest, held a few seconds, then down
    const t = anim.t, T = 4.5, e = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    anim.show = t < 1 ? e(t) : t < T - 0.9 ? 1 : 1 - e((t - (T - 0.9)) / 0.9); anim.osc = Math.sin(t * 2 * Math.PI * 0.9) * Math.min(1, Math.max(0, t - 0.8)) * Math.min(1, Math.max(0, T - 0.9 - t));
    if (t >= T) { anim.phase = 'idle'; anim.show = 0; anim.osc = 0; }
  } else if (anim.phase === 'dry') { // up beside the head, swept over the hair for a few seconds, and back down
    const t = anim.t, T = 6, e = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); }, on = Math.min(1, Math.max(0, (t - 0.8) / 0.5)) * Math.min(1, Math.max(0, (T - 1 - t) / 0.5));
    anim.dry = t < 1.1 ? e(t / 1.1) : t < T - 1 ? 1 : 1 - e((t - (T - 1)) / 1);
    anim.sweep = Math.sin((t - 0.8) * 2 * Math.PI * 0.45) * on; anim.sweepB = Math.sin((t - 0.8) * 2 * Math.PI * 0.22) * on; // slow, small
    if (t >= T) { anim.phase = 'idle'; anim.dry = 0; anim.sweep = 0; anim.sweepB = 0; }
  } else if (anim.phase === 'wave') { // the light stick swung forward and back, a few beats
    const t = anim.t, T = 3.2; anim.wave = Math.sin(t * 2 * Math.PI * 1.4) * Math.min(1, t / 0.35) * Math.min(1, Math.max(0, (T - t) / 0.35));
    if (t >= T) { anim.phase = 'idle'; anim.wave = 0; }
  } else if (anim.phase === 'type') {
    if (anim.t > 2.6) anim.phase = 'idle';
  } else if (anim.phase === 'pull') {
    const dl = doorLever(), bt = S.plan && S.plan.kind === 'bookTurn', k = clamp(anim.t / (dl ? 2.6 : bt ? 1.8 : 0.9), 0, 1); // a door in three beats (press, swing, let go), each eased on its own
    anim.open = dl || bt ? k : k * k * (3 - 2 * k);
    if (k >= 1) anim.phase = 'idle';
  } else {
    anim.pour = 1 - clamp(anim.t / 0.25, 0, 1);
    if (anim.t >= 0.25) { anim.phase = 'idle'; anim.pour = 0; }
  }
}

/* in front view the person stands between camera and product, so draw them see-through */
let ghostOn = false;
function setGhost(on) {
  if (on === ghostOn) return;
  ghostOn = on;
  for (const m of [mats.body, mats.joint, mats.band, mats.seat, mats.seatFrame]) { m.transparent = on; m.opacity = on ? 0.3 : 1; m.depthWrite = !on; m.needsUpdate = true; }
  if (!setGhost.hd) { setGhost.hd = new THREE.Mesh(R.head.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); setGhost.hd.renderOrder = 1; R.head.add(setGhost.hd); }
  setGhost.hd.visible = on; R.head.renderOrder = on ? 2 : 0; // see-through, only the face's outer skin: its depth laid first, so the lids and lips inside it don't show through as grey shards
}

/* a toilet's lid: shut by default; Play lifts it, with or without someone there */
function toiletLidStep(dt) {
  const lid = holder.userData.toiletLid; if (!lid) return;
  const want = anim.played ? 1 : 0, a = TOILET_LID.a ?? want, n = reduceMotion ? want : a + Math.sign(want - a) * Math.min(Math.abs(want - a), dt / 0.7);
  TOILET_LID.a = n; const e = n * n * (3 - 2 * n); lid.rotation.x = -deg(92) * e;
}
/* an umbrella's canopy: Play opens a closed one, folds an open one (a parasol); back to rest undoes it. cp.a is kept on the rig, so a rebuild mid-way starts where Play left it */
function canopyStep(dt) {
  const cp = holder.userData.canopy; if (!cp) return;
  const want = anim.played && !(cp.afterReach && (anim.phase === 'reach' || anim.reach < 1)) ? 1 : 0; if (cp.a === undefined) cp.a = anim.played ? 1 : 0; // afterReach: a phone slid or swung open only once it is up in the hand
  cp.a = reduceMotion ? want : cp.a + Math.sign(want - cp.a) * Math.min(Math.abs(want - cp.a), dt / (cp.dur || 1.6));
  if (cp.last === cp.a) return; cp.last = cp.a; const e = cp.a * cp.a * (3 - 2 * cp.a); cp.set(cp.fold ? 1 - e : e);
}
/* something carried in the right hand to the product: a plug (pushed into its socket at the end), a phone (tapped on a card terminal) */
let handThing = null;
function paperBallMesh() { // a crumpled sheet of paper, about 6cm across
  const g = new THREE.IcosahedronGeometry(0.028, 1), p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.16 * Math.sin(v.x * 211 + v.y * 137) * Math.cos(v.z * 173 - v.x * 59); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.95, flatShading: true })); m.castShadow = true; return m;
}
/* a fishing rod's line: hanging from the tip with its lure till the cast lets go, then the lure flies out on a high arc to land ~25 m ahead
   (a ring where it hits), the line trailing from the tip in a long belly */
let fishG = null;
function fishHook() { /* the end of the line: a small float-shaped lure body with a J hook hanging under it, the line tied to its top */
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 10).scale(1, 1.7, 1).translate(0, -0.016, 0), mats.foam); body.castShadow = true; g.add(body);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.0025, 0.0007, 6, 12).translate(0, 0, 0), steel)); /* the eye the line is tied to */
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.022, 6).translate(0, -0.042, 0), steel)); /* the shank */
  const bend = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0007, 6, 16, Math.PI * 1.15).rotateZ(Math.PI * 0.95).translate(0.0055, -0.053, 0), steel); g.add(bend); /* the bend up to the point */
  g.add(new THREE.Mesh(new THREE.ConeGeometry(0.0013, 0.004, 6).translate(0.011, -0.05, 0), steel)); /* the barb */
  return g;
}
function fishStep() {
  const on = S.source === 'box' && S.look === 'fishrod' && S.place === 'hand' && S.mode === 'use' && !!holder.userData.tip && personVis() !== 'off';
  if (!fishG) { const N = 64, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); fishG = new THREE.Group(); fishG.userData.N = N;
    fishG.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x4a4f55 })), fishHook(), new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7f9bb0, transparent: true, opacity: 0.8, side: THREE.DoubleSide })));
    fishG.renderOrder = 2; scene.add(fishG); }
  fishG.visible = on; if (!on) return;
  holder.updateMatrixWorld(true); human.updateMatrixWorld(true);
  const tip = holder.localToWorld(holder.userData.tip.clone()), e = FISHC, u = clamp((e - FISH_REL) / (1 - FISH_REL), 0, 1), [line, lure, ring] = fishG.children;
  const land = human.localToWorld(new V3(0, 0, FISH_FAR)); land.y = 0.01;
  let L, ctl;
  if (u <= 0) { L = tip.clone().add(new V3(0, -0.32, 0)); ctl = tip.clone().lerp(L, 0.5); } // hanging from the tip
  else { const f = u * (2 - u) /* quick off the rod, slowing */, P0 = fishG.userData.rel || tip; L = P0.clone().lerp(land, f); L.y += 4 * FISH_HI * f * (1 - f); if (f >= 1) L.copy(land);
    ctl = tip.clone().lerp(L, 0.45); ctl.y = Math.max(tip.y, L.y) + 0.9 * Math.sin(Math.PI * Math.min(1, f * 1.1)) - (f > 0.98 ? 1.2 : 0); }
  if (u <= 0) fishG.userData.rel = tip.clone();
  const p = line.geometry.attributes.position, N = fishG.userData.N; for (let i = 0; i < N; i++) { const t = i / (N - 1), a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; p.setXYZ(i, a * tip.x + b * ctl.x + c * L.x, Math.max(0.005, a * tip.y + b * ctl.y + c * L.y), a * tip.z + b * ctl.z + c * L.z); }
  p.needsUpdate = true; line.geometry.computeBoundingSphere(); lure.position.copy(L); ring.visible = u >= 1; ring.position.copy(land);
}
let petG = null; // the dog or cat at a pet product, and where its eyes are
const PET_OF = { dogS: 'dogM', dogM: 'dogJ', cat: 'catT' };
function petStep() {
  const on = typeof petOn === 'function' && petOn();
  if (!on) { if (petG) { scene.remove(petG); petG = null; } return; }
  const pk = PET_OF[S.det.petv] || 'dogJ', P0 = PRESETS[pk], key = [pk, S.pkey, S.w, S.d, S.h, S.scale].join();
  if (!petG || petG.userData.key !== key) {
    if (petG) scene.remove(petG);
    const inner = new THREE.Group(), sv = S.style, sl = S.look; S.style = P0.style; S.look = 'animal'; try { animalGeo(inner, P0.w / 1000, P0.d / 1000, P0.h / 1000); } finally { S.style = sv; S.look = sl; }
    inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const bb = new THREE.Box3().setFromObject(inner), len = bb.max.x - bb.min.x;
    inner.position.set(-bb.max.x, -bb.min.y, -(bb.min.z + bb.max.z) / 2); // its nose at the origin, its paws on the floor
    petG = new THREE.Group(); petG.add(inner); petG.userData.key = key; petG.userData.eye = new V3(-0.06 * len, (bb.max.y - bb.min.y) * (S.det.petv === 'cat' ? 0.8 : 0.84), 0); scene.add(petG);
  }
  product.updateMatrixWorld(true); const pb = visBox(product), c = pb.getCenter(new V3()), sz = pb.getSize(new V3());
  const f = new V3(0, 0, 1).applyQuaternion(holder.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; f.normalize(); // the product's front: the side it is used from
  const e = 0.5 * (Math.abs(f.x) * sz.x + Math.abs(f.z) * sz.z) + 0.03;
  petG.position.set(c.x + f.x * e, pb.min.y > 0.05 && S.place !== 'floor' ? 0 : Math.max(0, pb.min.y - 0.001), c.z + f.z * e); // just in front of it, on the floor
  petG.rotation.y = Math.atan2(f.z, -f.x); // facing it
  petG.visible = S.view !== 'first'; // seen from its own eyes: not drawn round the camera
}
const petEye = () => (petG && petG.parent ? petG.localToWorld(petG.userData.eye.clone()) : null);
let gloveL = null; // the left boxing glove, on the left fist
function gloveStep() {
  const th = S.look === 'thunder', on = S.source === 'box' && (S.look === 'bglove' || th) && S.plan && (S.plan.kind === 'guard' || S.plan.kind === 'bang') && human.visible;
  if (!on) { if (gloveL) { gloveL.parent && gloveL.parent.remove(gloveL); gloveL = null; } return; }
  const key = [S.look, S.w, S.d, S.h, S.persona, mats.foam.color.getHex(), dv('bclose')].join();
  if (!gloveL || gloveL.userData.key !== key) { if (gloveL) gloveL.parent && gloveL.parent.remove(gloveL); gloveL = th ? new THREE.Mesh(thunderGeom(S.w / 1000 * S.scale, S.d / 1000 * S.scale, S.h / 1000 * S.scale, true), new THREE.MeshPhysicalMaterial({ color: mats.foam.color, roughness: 0.25, clearcoat: 0.6 })) : new THREE.Mesh(bgloveGeom(S.w / 1000, S.d / 1000, S.h / 1000, true), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.DoubleSide })); gloveL.castShadow = true; gloveL.userData.key = key; hands[1].g.add(gloveL); }
  const sc = hands[1].g.scale.x || 1; gloveL.scale.setScalar(1 / sc);
}
let vrCtlMesh = null; // a VR controller in each fist: the grip through the hand, the tracking ring arched over the knuckles, a thumbstick on its face
function vrCtlStep() {
  const on = typeof vrCtl === 'function' && vrCtl() && human.visible;
  if (!on) { if (vrCtlMesh) { vrCtlMesh.forEach((m) => m.parent && m.parent.remove(m)); vrCtlMesh = null; } return; }
  if (!vrCtlMesh) { const dk = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: 0.55 }), lt = new THREE.MeshStandardMaterial({ color: 0xe9e9ea, roughness: 0.45 });
    vrCtlMesh = [0, 1].map((i) => { const g = new THREE.Group(), add = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; g.add(x); return x; }; const sd = i === 0 ? 1 : -1;
      add(new THREE.CylinderGeometry(0.016, 0.014, 0.11, 18).rotateX(Math.PI / 2), lt); // the grip, across the fist (along z)
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 20).rotateX(Math.PI / 2).translate(0, 0, 0.062), dk); // the face with the stick, out past the thumb
      add(new THREE.CylinderGeometry(0.003, 0.003, 0.01, 8).rotateX(Math.PI / 2).translate(0, 0, 0.074), dk); add(new THREE.SphereGeometry(0.0055, 10, 8).translate(0, 0, 0.08), dk);
      const ring = new THREE.TorusGeometry(0.045, 0.006, 8, 32, Math.PI * 1.25); ring.rotateY(Math.PI / 2); ring.rotateX(-0.3); ring.translate(0, 0.012, 0.075); add(ring, dk); // the tracking ring, out beyond the thumb side
      g.userData.sd = sd; hands[i].g.add(g); return g; }); }
  const HD = S.A.hd; vrCtlMesh.forEach((g, i) => { const sc = hands[i].g.scale.x || 1; g.scale.setScalar(1 / sc); g.position.set(g.userData.sd * (HD.palmT / 2 + 0.012), 0.92 * HD.palmLen, 0); g.rotation.y = Math.PI; });
}
let stylusMesh = null;
function stylusStep() { // a drawing tablet in use: its pen in the right hand, the nib on the surface
  const st = S.plan && S.plan.stylus && S.mode === 'use' ? S.plan.stylus : null;
  const dropS = () => { if (stylusMesh) { stylusMesh.parent && stylusMesh.parent.remove(stylusMesh); const p = stylusMesh.userData.pal; if (p && p.parent) p.parent.remove(p); stylusMesh = null; } };
  if (!st) { dropS(); return; }
  const pk = S.look === 'notebook' ? dv('pen') || 'ball' : S.look === 'easel' ? 'brush' : 'stylus';
  if (stylusMesh && (stylusMesh.userData.pk !== pk || (stylusMesh.userData.pal && stylusMesh.userData.who !== S.persona))) dropS();
  if (!stylusMesh) { const g = new THREE.Group(), dk = new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.6 }); const add = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; g.add(x); }; g.userData.pk = pk;
    if (pk === 'brush') { const wd = new THREE.MeshStandardMaterial({ color: 0xb5402e, roughness: 0.5 }), fe = new THREE.MeshStandardMaterial({ color: 0xc9cdd1, metalness: 0.8, roughness: 0.3 }), br = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.9 }); add(new THREE.CylinderGeometry(0.0035, 0.0055, 0.2, 14).translate(0, 0.14, 0), wd); add(new THREE.CylinderGeometry(0.0045, 0.0042, 0.03, 14).translate(0, 0.031, 0), fe); add(new THREE.ConeGeometry(0.0042, 0.018, 14).rotateX(Math.PI).translate(0, 0.009, 0), br); // a long-handled brush: the handle, the ferrule, the bristles
      const pal = new THREE.Group(), wn = palWrist(), cl = Math.hypot(wn.x, wn.y), ca = Math.atan2(wn.y, wn.x), ps = []; for (let i = 0; i < 360; i++) { const a = i * Math.PI / 180, e = 1 / Math.hypot(Math.cos(a) / 0.17, Math.sin(a) / 0.12), da = Math.atan2(Math.sin(a - ca), Math.cos(a - ca)), q = wn.r * wn.r - (cl * Math.sin(da)) ** 2, rr = Math.abs(da) < 1.5 && q > 0 ? Math.min(e, cl * Math.cos(da) - Math.sqrt(q)) : e; ps.push(new THREE.Vector2(rr * Math.cos(a), rr * Math.sin(a))); } // the oval board, a bite out of its rim where the wrist and forearm come in
      const sh = new THREE.Shape(ps.map((_, i) => { const v = new THREE.Vector2(); for (let k = -3; k <= 3; k++) v.add(ps[(i + k + 360) % 360]); return v.divideScalar(7); })); 
      const hole = new THREE.Path(); hole.absellipse(PAL_HOLE.x, -PAL_HOLE.z, 0.021, 0.016, 0, Math.PI * 2, true, -0.955); sh.holes.push(hole); // its corners eased, the thumb hole cut through near its inner end, longer the way the thumb leans
      const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: false, curveSegments: 32 }).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd6b07c, roughness: 0.6 })); pm.castShadow = true; pal.add(pm);
      [0xd8302c, 0x2d5fbf, 0xf2c33a, 0x3bb54a, 0xffffff, 0x1d1d1d].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8).scale(1, 0.35, 1), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })); const a = -0.6 + i * 0.42; b.position.set(0.11 * Math.cos(a) + 0.01, 0.006, -0.075 * Math.sin(a) - 0.01); pal.add(b); }); // the paint blobs round the rim
      g.userData.pal = pal; g.userData.who = S.persona; hands[1].g.add(pal); }
    else if (pk === 'pencil') { const y = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.6 }), wd = new THREE.MeshStandardMaterial({ color: 0xe8c99a, roughness: 0.8 }); add(new THREE.CylinderGeometry(0.0036, 0.0036, 0.15, 6).translate(0, 0.093, 0), y); add(new THREE.ConeGeometry(0.0036, 0.016, 6).rotateX(Math.PI).translate(0, 0.008, 0), wd); add(new THREE.ConeGeometry(0.0011, 0.004, 8).rotateX(Math.PI).translate(0, 0.002, 0), dk); add(new THREE.CylinderGeometry(0.0038, 0.0038, 0.008, 12).translate(0, 0.17, 0), new THREE.MeshStandardMaterial({ color: 0xc9cdd1, metalness: 0.7, roughness: 0.3 })); add(new THREE.CylinderGeometry(0.0036, 0.0036, 0.008, 12).translate(0, 0.178, 0), new THREE.MeshStandardMaterial({ color: 0xe98a9a, roughness: 0.8 })); } // a yellow hex pencil, sharpened, its eraser
    else if (pk === 'fountain') { const gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 }); add(new THREE.CylinderGeometry(0.0055, 0.0045, 0.12, 20).translate(0, 0.085, 0), dk); add(new THREE.CylinderGeometry(0.0057, 0.0057, 0.004, 20).translate(0, 0.1, 0), gold); add(new THREE.ConeGeometry(0.0042, 0.022, 20).scale(1, 1, 0.4).rotateX(Math.PI).translate(0, 0.011, 0), gold); } // a black fountain pen, gold nib and band
    else if (pk === 'ball') { const wh = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.4 }); add(new THREE.CylinderGeometry(0.0045, 0.0045, 0.13, 16).translate(0, 0.08, 0), wh); add(new THREE.ConeGeometry(0.0045, 0.014, 16).rotateX(Math.PI).translate(0, 0.007, 0), wh); add(new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 10).translate(0, 0.15, 0), dk); add(new BoxG(0.002, 0.04, 0.003).translate(0.005, 0.12, 0), dk); } // a white click ballpoint, its clip and plunger
    else add(new THREE.CylinderGeometry(0.0055, 0.0062, 0.13, 16).translate(0, 0.08, 0), dk); add(new THREE.ConeGeometry(0.0055, 0.015, 16).rotateX(Math.PI).translate(0, 0.0075, 0), dk); add(new THREE.CylinderGeometry(0.0064, 0.0064, 0.03, 16).translate(0, 0.035, 0), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.9 })); // body, nib, rubber grip
    stylusMesh = g; hands[0].g.add(g); }
  const sc = hands[0].g.scale.x || 1; stylusMesh.scale.setScalar(1 / sc); stylusMesh.position.copy(st.nib); stylusMesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), st.d.clone().negate()); if (stylusMesh.userData.pal) { const p = stylusMesh.userData.pal, hs = hands[1].g.scale.x || 1, h = palHold(S.A.hd); p.scale.setScalar(1 / hs); p.quaternion.copy(palTurn()); p.position.set(h.xp, h.hole.y, h.hole.z).sub(PAL_HOLE.clone().applyQuaternion(p.quaternion)).multiplyScalar(1 / hs); } // from the nib back up through the fingers
}
/* sport supports (hidden with the support): what goes with the picked thing of a sport, in the person's frame. A ball in the hands: its goal or
   hoop behind them. At a goal: the ball at the kicker's feet, and a goalkeeper on the line holding a ball. At a hoop: a basketball in both
   hands. With a racket or a bat: its ball (or shuttle) in the other hand. The big field itself stays out unless it is the thing picked */
const SPORTG = new THREE.Group(); scene.add(SPORTG);
const SPORT = { key: '', keeper: null, kKey: '', hand: null };
function sportBallMesh(kind) { const r = { basket: 0.12, soccer: 0.11, tennis: 0.0335, ping: 0.02, shuttle: 0.03 }[kind] || 0.11;
  if (kind === 'shuttle') { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.6 }); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.0125, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), w)); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.013, 0.06, 20, 1, true).translate(0, 0.03, 0), Object.assign(w.clone(), { side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))); g.userData.r = r; return g; } // cork down, the skirt up
  const m = new THREE.MeshPhysicalMaterial({ color: kind === 'basket' ? 0xd9622b : kind === 'tennis' ? 0xd5e33b : 0xf4f4f2, map: kind === 'basket' || kind === 'soccer' ? ballTex(kind) : null, roughness: kind === 'basket' || kind === 'tennis' ? 0.85 : 0.45 }), x = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); x.castShadow = true; x.userData.r = r; return x; }
function sportWant() { if (S.source !== 'box' || S.propOff || !human.visible) return '';
  if (S.look === 'ball') return S.style === 'soccer' ? 'goalBack' : S.style === 'basket' ? 'hoopBack' : '';
  if (S.look === 'theatre') return (S.mode === 'use' && !carried() ? 'popcorn' : 'cine') + (userImgKey('screen') || '');
  if (S.look === 'bow') return 'arrowTarget';
  if (S.look === 'goal') return 'kick'; if (S.look === 'hoop') return S.mode === 'use' ? 'hoopBall' : 'hoopFeet';
  if (S.look === 'racket') return S.style === 'tennis' ? 'hand:tennis' : S.style === 'bad' ? 'hand:shuttle' : S.style === 'ping' ? 'hand:ping' : '';
  return ''; }
function sportClear() { for (const c of [...SPORTG.children]) { SPORTG.remove(c); c.traverse((m) => m.geometry && m.geometry.dispose()); } if (SPORT.hand) { SPORT.hand.parent && SPORT.hand.parent.remove(SPORT.hand); SPORT.hand = null; } }
function keeperBuild() { // the person again, turned round on the goal line, the arms round a ball held at the chest
  const pose = S.pose; if (!pose || !pose.P || !pose.arms || pose.arms.length < 2) return null;
  const A = S.A, HD = A.hd, r = 0.11, pad = HD.palmT / 2 + 0.003, a0 = pose.arms[0].sh, a1 = pose.arms[1].sh, cx = (a0.x + a1.x) / 2;
  const C = new V3(cx, (a0.y + a1.y) / 2 - 0.32, Math.max(a0.z, a1.z) + 0.1 + r + 0.08);
  const arms = pose.arms.map((a) => { const s = Math.sign(a.sh.x - cx) || 1, F = handFrame(new V3(-s, 0, 0), new V3(0, 0.2, 1)), W = C.clone().add(new V3(s * (r + pad), 0, -0.15 * r)).addScaledVector(F.y, -0.5 * HD.palmLen), ik = armIK(a.sh, W, A, new V3(s * 0.6, -1, -0.3)); return { ...a, el: ik.el, wr: ik.wr, q: F.q, hp: ballWrapPose(HD, r) }; });
  if (SPORT.hand) SPORT.hand.visible = false;
  applyPose({ P: pose.P, arms }); human.updateMatrixWorld(true); const g = human.clone(true);
  g.traverse((m) => { if (m.isLine || m.isSprite || m.isPoints) { m.visible = false; return; } if (m.isMesh) { m.geometry = m.geometry.clone(); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); m.frustumCulled = false; } });
  applyPose(pose); human.updateMatrixWorld(true);
  if (SPORT.hand) SPORT.hand.visible = true;
  const b = sportBallMesh('soccer'); b.position.copy(C); b.scale.setScalar(1 / (human.scale.x || 1)); g.add(b); g.userData.keeper = true; return g; }
function sportPropStep() {
  if (typeof CMP !== 'undefined' && CMP.busy) return;
  { const h = holder.userData.frontHide; if (h) h.visible = S.view !== 'front'; for (const c of SPORTG.children) if (c.userData.cine) c.visible = S.view !== 'front'; } // what stands in front of the sitter would hide them seen from the front
  const want = sportWant();
  if (want !== SPORT.key) { sportClear(); SPORT.key = want; SPORT.kKey = '';
    if (want === 'goalBack') { const g = new THREE.Group(); withWhite(() => goalGeo(g, 7.32, 2.0, 2.44)); g.position.set(0, 0, -4); SPORTG.add(g); } // the goal 4 m behind
    if (want === 'arrowTarget') { const g = new THREE.Group(); atargetGeo(g, 1.3, 1.6, 2.0); g.rotation.y = Math.PI; g.position.set(0, 0, 12); SPORTG.add(g); } // the target downrange, 12 m ahead (70 m in a match), its face to the archer
    if (want === 'hoopBack') { const g = new THREE.Group(); hoopGeo(g, 1.8, 2.3, 3.95); g.position.set(0, 0, -2.6); SPORTG.add(g); }
    if (want === 'kick') { const b = sportBallMesh('soccer'); b.position.set(-0.1, b.userData.r, 0.3); SPORTG.add(b); }
    if (want === 'hoopFeet') { const b = sportBallMesh('basket'); b.position.set(-0.12, b.userData.r, 0.3); SPORTG.add(b); }
    if (/^(popcorn|cine)/.test(want)) { const g = cineScreen(); g.userData.cine = true; g.position.set(0, 0, 5.6); SPORTG.add(g); } // the screen, a few metres ahead (a small room's: a big hall's is further off and larger)
    if (want.startsWith('popcorn')) { const g = new THREE.Group(), pap = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.8 }), red = new THREE.MeshStandardMaterial({ color: 0xc8312b, roughness: 0.8 });
      for (let i = 0; i < 12; i++) { const a0 = i * Math.PI / 6; g.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 0.78, 1.5, 6, 1, true, a0, Math.PI / 6), i % 2 ? red : pap)); } // a striped paper bucket (unit radius, scaled to fit between the hands)
      g.add(new THREE.Mesh(new THREE.CircleGeometry(0.97, 24).rotateX(-Math.PI / 2).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color: 0xe9d49a, roughness: 1 }))); // the popcorn below the heap, filling the rim
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const kern = new THREE.IcosahedronGeometry(0.15, 1), pos = kern.attributes.position; for (let i = 0; i < pos.count; i++) { const v = new V3().fromBufferAttribute(pos, i), k = 0.7 + 0.5 * Math.abs(Math.sin(v.x * 31 + v.y * 17) * Math.cos(v.z * 23)); v.multiplyScalar(k); pos.setXYZ(i, v.x, v.y, v.z); } kern.computeVertexNormals(); // a puffed kernel: lumpy, not a ball
      const cols = [0xfbf3dc, 0xf3e3b0, 0xfffaf0], N = 150, ims = cols.map((c) => new THREE.InstancedMesh(kern, new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }), N)), cnt = [0, 0, 0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
      for (let i = 0; i < N * 3; i++) { const rr = Math.sqrt(rnd()) * 1.02, a = rnd() * Math.PI * 2, dome = 0.42 * (1 - rr * rr / 1.1), y = 0.66 + dome * rnd() * 1.1 + 0.05 * rnd(), j = i % 3, sc = 0.8 + 0.5 * rnd(); // heaped over the rim, higher in the middle
        E.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3); Q.setFromEuler(E); M.compose(new V3(Math.cos(a) * rr, y, Math.sin(a) * rr), Q, new V3(sc, sc * (0.8 + 0.3 * rnd()), sc)); ims[j].setMatrixAt(cnt[j]++, M); }
      ims.forEach((m) => g.add(m));
      g.userData.pop = true; SPORTG.add(g); }
    if (want === 'hoopBall') { const b = sportBallMesh('basket'); b.userData.hold = true; SPORTG.add(b); }
    if (want.startsWith('hand:')) { SPORT.hand = sportBallMesh(want.slice(5)); hands[1].g.add(SPORT.hand); } }
  SPORTG.visible = !!want; if (SPORT.keeper && want !== 'kick') SPORT.keeper.visible = false; if (!want) return;
  SPORTG.position.copy(human.position); SPORTG.quaternion.copy(human.quaternion);
  for (const c of SPORTG.children) if (c.userData.pop && hands[0] && hands[1]) { // the popcorn bucket on the lap, between the two hands, its sides against the palms
    const a = hands[0].g.getWorldPosition(new V3()), b = hands[1].g.getWorldPosition(new V3()), inv = SPORTG.matrixWorld.clone(), sc = human.scale.x || 1, HD = S.A.hd; SPORTG.updateMatrixWorld(true); inv.copy(SPORTG.matrixWorld).invert(); a.applyMatrix4(inv); b.applyMatrix4(inv);
    const r = Math.max(0.06, a.distanceTo(b) / 2 - HD.palmT * sc * 0.6), h = r * 1.5; c.scale.setScalar(r); c.position.set((a.x + b.x) / 2, Math.min(a.y, b.y) - HD.palmLen * sc * 0.25 + h / 2, (a.z + b.z) / 2 + HD.palmLen * sc * 0.15); }
  for (const c of SPORTG.children) if (c.userData.hold && S._ballC) c.position.copy(S._ballC).multiplyScalar(human.scale.x || 1);
  if (SPORT.hand) { const HD = S.A.hd, sc = hands[1].g.scale.x || 1, r = SPORT.hand.userData.r; SPORT.hand.scale.setScalar(1 / sc); SPORT.hand.position.set(-(HD.palmT / 2 + r * 0.8), 0.55 * HD.palmLen, 0.01); } // in the left palm
  if (want === 'kick') { const k = [S.persona, S.height, S.bmi, S.scale, S.w, S.d, S.h, S.mode].join('|');
    if (k !== SPORT.kKey) { SPORT.kKey = k; if (SPORT.keeper) { scene.remove(SPORT.keeper); SPORT.keeper.traverse((m) => m.geometry && m.geometry.dispose()); } SPORT.keeper = keeperBuild(); if (SPORT.keeper) scene.add(SPORT.keeper); }
    if (SPORT.keeper) { product.updateMatrixWorld(true); SPORT.keeper.position.copy(holder.localToWorld(new V3(0, 0, -0.7))); holder.getWorldQuaternion(SPORT.keeper.quaternion); SPORT.keeper.scale.copy(human.scale); SPORT.keeper.visible = true; } }
  else if (SPORT.keeper) SPORT.keeper.visible = false;
}
/* the audience round a runway or a concert stage: people of several builds on the floor beside it, looking up at the performer. The support
   button hides them. Each is the app's own mannequin, posed once by running the scene for that person, merged into one lighter mesh and reused */
const AUDG = new THREE.Group(); scene.add(AUDG);
const AUD = { key: '', tpl: null, mat: null };
const AUD_WHO = [['adultF', 0], ['adultM', 0], ['elderF', 0], ['teen', 0], ['child', 0], ['wheel', 0], ['adultF', 1], ['adultM', 1], ['elderM', 1]]; // 1: sat on a chair, as the front row of a fashion show is
const audWant = () => S.source === 'box' && S.look === 'stage' && !S.propOff && human.visible && holder.children.length > 0;
function audLight(geo, mw, c, out) { // one part of the person, its corners closer than 9 mm run together, in the person's own coordinates and with its color
  const p = geo.attributes.position, ix = geo.index, cell = 0.009, map = new Map(), sum = [], id = new Int32Array(p.count), v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mw); const k = Math.round(v.x / cell) + ',' + Math.round(v.y / cell) + ',' + Math.round(v.z / cell); let j = map.get(k); if (j === undefined) { j = sum.length; map.set(k, j); sum.push([0, 0, 0, 0]); } const s = sum[j]; s[0] += v.x; s[1] += v.y; s[2] += v.z; s[3]++; id[i] = j; }
  const b = out.pos.length / 3, n = ix ? ix.count : p.count, flip = mw.determinant() < 0; for (const s of sum) { out.pos.push(s[0] / s[3], s[1] / s[3], s[2] / s[3]); out.col.push(c.r, c.g, c.b); }
  for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((k) => id[ix ? ix.getX(i + k) : i + k]); if (q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) continue; out.idx.push(b + q[0], b + q[flip ? 2 : 1], b + q[flip ? 1 : 2]); } }
function audTemplates() {
  const sv = { ...S }, av = { ...anim }, tpl = []; CMP.busy = true; CMP.inB = true; human.remove(REACH);
  try { for (const [who, sit] of AUD_WHO) { const p = PERSONAS[who]; Object.assign(S, { persona: who, height: p.h, bmi: p.bmi, stoop: null, bow: 0, pv: null, posture: sit ? 'sit' : 'stand' });
    anim.key = [S.pkey, S.place, S.mode, S.persona, S.posture, S.source].join('|'); Object.assign(anim, { played: false, phase: 'idle', reach: 0 }); refresh({}); applyPose(poseNow()); human.updateMatrixWorld(true);
    const inv = human.matrixWorld.clone().invert(), out = { pos: [], col: [], idx: [] }, k = human.scale.x || 1;
    human.traverseVisible((m) => { if (!m.isMesh || !m.geometry.attributes.position || Array.isArray(m.material) || m.material.opacity < 0.2) return; audLight(m.geometry, new THREE.Matrix4().makeScale(k, k, k).multiply(inv).multiply(m.matrixWorld), m.material.color || new THREE.Color(0xeaeaea), out); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.setIndex(out.idx); g.computeVertexNormals(); g.computeBoundingSphere(); tpl.push(g); } }
  catch (e) { console.warn(e); }
  finally { for (const k of Object.keys(S)) if (!(k in sv)) delete S[k]; Object.assign(S, sv); Object.assign(anim, av); CMP.inB = false; CMP.busy = false; human.add(REACH); }
  AUD.tpl = tpl; refresh({}); }
function audLayout() { // where they are, in the stage's own metres (x across, z from the back 0 out to the audience at -D): [x, z, who, looks at x, z]
  const k = S.scale || 1, P = dims(), W = P.W * k, D = P.D * k, L = [], st = [0, 1, 3, 2], se = [6, 7, 8]; let n = 0;
  const add = (x, z, who, tx, tz) => L.push([x, z, who, tx, tz]);
  if (S.style === 'run') { const c = Math.max(2, Math.min(9, Math.floor((D - 0.9) / 0.95))), gap = (D - 0.9) / c;
    for (const s of [-1, 1]) for (let i = 0; i < c; i++) { const z = -0.9 - gap * (i + 0.5); // a seated front row along both sides, a standing row behind
      add(s * (W / 2 + 1.15), z, s < 0 && i === c - 2 ? 5 : se[(i + (s > 0 ? 1 : 0)) % 3], 0, z - 0.4); if (i % 2 === (s > 0 ? 0 : 1)) add(s * (W / 2 + 2.25), z + gap * 0.5, s > 0 && i === c - 1 ? 4 : st[n++ % 4], 0, z); }
    for (const x of [-0.75, 0.1, 0.9]) add(x * Math.max(1, W / 2.438), -D - 2.4 - Math.abs(x) * 0.2, st[n++ % 4], 0, -D + 1); // at the end, where the photographers stand
    return L; }
  if (S.style === 'str') { let i = 0; const c = Math.max(2, Math.min(7, Math.floor((W / k - 1) / 1.25))), g = Math.min(1.25, (W / k - 1) / c), jt = (q) => ((Math.sin(q * 12.9898) * 43758.5453) % 1) * 0.16; // straight: rows across the front, the performer in the middle
    for (let r = 0; r < 4; r++) for (let q = 0; q < c; q++) { i++; if ((q + r * 2) % 3 === 2) continue; const x = (q - (c - 1) / 2) * g + (r % 2) * 0.4; add(x + jt(i), -D - 1.7 - r * 1.2 + jt(i + 9), r === 0 && q === 0 ? 5 : r === 0 && q === c - 1 ? 4 : st[(i + r) % 4], 0, -D + 1.3); }
    return L; }
  const rl = clamp((+dv('srunL') || 7315) / 1000 * k, k, D - 3 * k), rw = clamp((+dv('srunW') || 2438) / 1000 * k, 1.2 * k, W - 2 * k), hd = dv('shead') === 'on', hw = hd ? Math.min(W, rw * 2) : rw, hz = -D + (hd ? Math.min(rl * 0.5, 3.66 * k) : 0), zf = -(D - rl);
  const jit = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.16; let i = 0;
  const rows = Math.min(6, Math.max(1, Math.floor((rl - 1.6) / 1.15))), dz = (rl - 1.6) / rows;
  for (const s of [-1, 1]) for (let r = 0; r < rows; r++) { const z = zf - 1.8 - dz * r, x0 = (z < hz + 0.8 ? hw : rw) / 2 + 1.05, cols = Math.min(4, Math.max(1, Math.floor((W / 2 + 0.4 - x0) / 1.25) + 1)); // beside the runway
    for (let c = 0; c < cols; c++) { const x = x0 + c * 1.25 + (r % 2) * 0.35; i++; if ((c + r) % 3 === 2) continue; add(s * x + jit(i), z + jit(i + 40), c === 0 && r === 2 ? (s < 0 ? 5 : 4) : st[(i + r) % 4], 0, -D + 1.3); } }
  for (let r = 0; r < 2; r++) for (let c = -2; c <= 2; c++) { i++; if (r && c % 2 === 0) continue; add(c * 1.15 + jit(i), -D - 1.7 - r * 1.2 + jit(i + 9), st[(i + r) % 4], 0, -D + 1.3); } // in front of its end
  return L; }
function audStep() {
  if (typeof CMP !== 'undefined' && CMP.busy) return; const want = audWant(); AUDG.visible = want; if (!want) return;
  if (!AUD.tpl) audTemplates(); if (!AUD.tpl || AUD.tpl.length < AUD_WHO.length) return;
  if (!AUD.mat) AUD.mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xd4d6d9, roughness: 0.85 }); // a little darker than the person on the stage
  const key = JSON.stringify([S.style, S.w, S.d, S.scale, dv('srunL'), dv('srunW'), dv('shead'), human.position.toArray().map((v) => Math.round(v * 20)), holder.getWorldPosition(new V3()).toArray().map((v) => Math.round(v * 100))]);
  if (key === AUD.key) return; AUD.key = key; AUDG.clear(); product.updateMatrixWorld(true); holder.getWorldPosition(AUDG.position); holder.getWorldQuaternion(AUDG.quaternion); AUDG.updateMatrixWorld(true);
  for (const [x, z, who, tx, tz] of audLayout()) { const m = new THREE.Mesh(AUD.tpl[who], AUD.mat); m.position.set(x, 0, z); m.rotation.y = Math.atan2(tx - x, tz - z); m.castShadow = true; m.receiveShadow = true;
    const w = AUDG.localToWorld(m.position.clone()); m.position.y = -w.y; if (human.position.y < 0.05 && Math.hypot(w.x - human.position.x, w.z - human.position.z) < 1) continue; AUDG.add(m); } // on the floor; nobody inside the person using it
  if (typeof PEN !== 'undefined') PEN.ver++; }
function handThingStep() {
  stylusStep(); sportPropStep(); audStep(); vrCtlStep(); gloveStep(); petStep(); fishStep();
  const plug = holder.userData.plug, ball = !!(S.plan && S.plan.ball), tap = S.source === 'box' && ball && S.mode === 'use' && S.plan && S.plan.kind === 'press';
  const want = anim.played && S.mode === 'use' && S.plan && S.plan.kind === 'press' && (plug || tap);
  if (!want) { if (handThing) { handThing.parent && handThing.parent.remove(handThing); handThing = null; } if (plug) plug.visible = false; return; }
  const home = plug && (anim.phase !== 'reach' || anim.reach >= 0.999);
  if (plug) {
    if (home) { if (handThing) { handThing.parent && handThing.parent.remove(handThing); handThing = null; } const k = holder.userData.socket; plug.visible = true; plug.position.copy(k.at).addScaledVector(k.n, 0.0005); plug.quaternion.setFromUnitVectors(new V3(0, 1, 0), k.n); return; } // pushed home
    plug.visible = false;
  }
  if (handThing && handThing.userData.ball !== ball) { handThing.parent && handThing.parent.remove(handThing); handThing = null; }
  if (!handThing) { handThing = plug ? plugMesh() : ball ? paperBallMesh() : tapPhoneMesh(); handThing.userData.ball = ball; hands[0].g.add(handThing); }
  const tip = S.plan.tip.clone(), sc = hands[0].g.scale.x || 1;
  if (plug) { handThing.position.copy(tip).add(new V3(0, PLUG_L / sc, 0)); handThing.rotation.set(Math.PI, 0, 0); } // ahead of the fingertip, the pins out in front
  else if (ball) handThing.position.copy(tip).add(new V3(0.026 / sc, 0, 0)); // under the palm, the curled fingers round it
  else handThing.position.copy(tip).add(new V3(0.008 / sc, -0.07 / sc, 0)); // flat in the palm, the screen to the hand
  handThing.scale.setScalar(1 / sc);
}
function dwDoorStep(dt) { // a dishwasher's door: drops open on Play
  const d = holder.userData.dwDoor; if (!d) return;
  const want = anim.played && (anim.phase !== 'reach' || anim.reach > 0.9) ? 1 : 0, a = DW_DOOR.a ?? want, n = reduceMotion ? want : a + Math.sign(want - a) * Math.min(Math.abs(want - a), dt / 0.9);
  DW_DOOR.a = n; d.rotation.x = deg(88) * n * n * (3 - 2 * n);
}
const clock = new THREE.Clock();
/* a heavy product (a car: half a million triangles, drawn four times a frame) on a device that can't keep up: while Play is moving, the corner shading is left out and the shadows are redrawn every few frames, so the lid goes up without stalling; at rest the full picture is back */
const PHONE_W = matchMedia('(max-width: 860px)').matches;
const LITE = { on: false, ms: 0.016, n: 0, slow: false, s: 0 };
function liteStep(raw) {
  const cp = holder.userData.canopy, moving = (anim.phase !== 'idle' && anim.phase !== 'wait') || (!!cp && cp.a !== undefined && cp.a > 0 && cp.a < 1);
  LITE.ms += (Math.min(raw, 0.3) - LITE.ms) * 0.2; LITE.on = moving && (LITE.on || LITE.ms > 0.04 || (PHONE_W && DRAW.tris > 60000)); /* a car on a phone: light from the first frame of the lid */ LITE.slow = LITE.slow ? LITE.ms > 0.018 : LITE.ms > 0.03; // at rest too, a device that falls behind draws the shadows now and then, not in every frame
}
function tick() {
  if (window.frameElement && !window.frameElement.getClientRects().length) return; // the list's preview, put away: it rests
  const pv = personVis(); setGhost(pv === 'ghost'); human.visible = pv !== 'off' && !renderer.xr.isPresenting; syncGhostBtn();
  const raw = clock.getDelta(), dt = Math.min(raw, 0.1); liteStep(raw); stepAnim(dt); /* up to 0.1 s a frame: on a slow device a motion still ends on time */ rideStep(dt);
  const now = performance.now(), cn = holder.userData.canopy, key = [PEN.ver, anim.phase, anim.played, S.view, S.mode, pv, human.visible].join('|');
  const calm = CALM.pose && key === CALM.key && CALM.n > 12 && now - CALM.t < 400 && anim.phase === 'idle' && !ghostWait && !renderer.xr.isPresenting && !(cn && cn.a > 0 && cn.a < 1); // nothing but the view has moved for a while: the body and the hands stay as they are, looked at again now and then
  CALM.m = CALM.n; CALM.n = 0; CALM.key = key; // counted up again by drawSig
  if (!calm) {
    human.updateMatrixWorld(true); CALM.t = now;
    CALM.pose = poseNow(); S.pose = CALM.pose; applyPose(CALM.pose); placeExtras(CALM.pose); cmpTick();
  }
  const pose = CALM.pose;
  if (renderer.xr.isPresenting) { if (typeof vrFrame === 'function') vrFrame(); renderer.render(scene, perspCam); return; } // in the headset: plain, the person's own body out of the way
  if (S.view === 'first') firstPerson(pose);
  else (isOrtho() ? controlsO : controlsP).update(dt); // the time since the last frame: the turntable turns as fast on a 120 Hz phone as on a 60 Hz screen
  { const bz = holder.userData.buzz; if (bz) bz.set(anim.played && S.mode === 'use' ? performance.now() / 1000 : -1); } // a pager buzzing while it plays
  toiletLidStep(dt); canopyStep(dt); dwDoorStep(dt); trayStep(dt); handThingStep(); FOOT.k = FOOT.on ? anim.reach : 0; { const pd = holder.userData.pedal; if (pd) pd.g.rotation.x = deg(10) * (FOOT.on ? anim.reach : 0); }
  drawScene(true);
  if (!calm || DRAW.did) updateOverlay(pose);
  if (ghostWait && anim.phase !== 'reach' && !--ghostWait) S.autoGhost = hiddenByPerson(); // not while the hands are on their way: judged where they end up
}

/* the detail-size rows for the current chair, table or headphones: built when the kind changes, values kept in step on every refresh */
let detKey = '';
/* which panels show: the detail sizes when a row in them does something (the corner R among them), the material when it has a row or the model has glass.
   A row that changes nothing on this product (NOEFF, found by trying each one) is greyed out and can't be moved */
const noEff = () => { if (S.source === 'box' && S.look === 'induct' && roundBase()) return ['rr']; /* a round hob has no corners */ const l = (S.source === 'box' && typeof NOEFF !== 'undefined' && NOEFF[S.pkey]) || []; const d0 = (PRESETS[S.pkey] && PRESETS[S.pkey].det) || {}; return Object.keys(S.det || {}).some((k) => S.det[k] != null && String(S.det[k]) !== String(d0[k]) && !l.includes(k)) ? [] : l; }; // found with the other details at their defaults: once one is changed, every row is live again
/* the general corner row in mm: the R of the product's largest rounded face as it is drawn now, from 0 to the most it takes */
function rrSync() { const top = rrMm(150) || 0, st = top <= 2 ? 0.05 : top <= 20 ? 0.1 : 0.5, v = rrMm() || 0;
  for (const a of ['rrIn', 'rrN']) { const el = $(a); el.max = top.toFixed(2); el.step = a === 'rrN' ? 'any' : st; if (document.activeElement !== el) el.value = +v.toFixed(st < 0.1 ? 2 : 1); } }
function panelVis() {
  const ne = noEff(), own = [...$('rRows').children].some((r) => R_KEYS.includes(r.dataset.k) && !r.hidden), rrOn = S.source !== 'model' && !own, rrOff = ne.includes('rr') || !RRM; /* no effect: shown faded and locked, like the rows below */ // a product with a corner row of its own: that one row is its corner
  for (const r of [...$('detRows').children, ...$('matRows').children, ...$('rRows').children]) { if (r.id === 'rrRow') continue; const off = ne.includes(r.dataset.k); r.classList.toggle('noeff', off); r.title = off ? L('이 제품에는 적용되지 않아요', 'Has no effect on this product') : ''; for (const el of r.querySelectorAll('input,button')) el.disabled = off; }
  $('rrRow').hidden = !rrOn; $('rrRow').classList.toggle('noeff', rrOff); $('rrRow').title = rrOff ? L('이 제품에는 적용되지 않아요', 'Has no effect on this product') : ''; for (const el of $('rrRow').querySelectorAll('input,button')) el.disabled = rrOff;
  const live = [...$('detRows').children].some((r) => !r.hidden && !r.classList.contains('noeff'));
  $('detField').hidden = !live;
  $('matField').hidden = !$('matRows').children.length && !S._hasGlass;
}
const MAT_KEYS = ['mat', 'fin', 'bmat', 'fdmat', 'btmat', 'nmat', 'wsmat', 'ttmat', 'dmat', 'vmat', 'scmat', 'tmat', 'jmat', 'rtop', 'smat', 'stemCol', 'fcol', 'partCol', 'anodR', 'fmat', 'meshD', 'imgT', 'glOp', 'glFrost']; // material rows: shown as swatches, above the color
const R_KEYS = ['rad', 'corner', 'krad']; // a corner's radius: always under the height in Size, in the same form
const FORM_KEYS = ['form', 'hform', 'bform', 'sform', 'gtype', 'btype', 'spout']; // a product's form: shown first
const FORM_IC = { cyl: '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.6"/><path d="M5.5 6.5v11c0 1.45 2.9 2.6 6.5 2.6s6.5-1.15 6.5-2.6v-11"/>', round: '<circle cx="12" cy="12" r="7.5"/>', sphere: '<circle cx="12" cy="12" r="7.5"/>', cube: '<path d="M4 9h11v11H4zM4 9l5-5h11l-5 5M15 20l5-5V4"/>', box: '<rect x="5" y="5" width="14" height="14"/>', square: '<rect x="5" y="5" width="14" height="14"/>', rect: '<rect x="3.5" y="6.5" width="17" height="11"/>', oval: '<ellipse cx="12" cy="12" rx="8.5" ry="6"/>' }; // a form's choice with its outline before the word: round or square at a glance
const setRRows = (l) => $('rRows').replaceChildren(...l, $('rrRow'));
function syncDetail() {
  const k = detKind() || (isElec() ? 'elec' : null), box = $('detField'); // a phone or such with no details of its own still has its material row
  box.hidden = !detKind();
  if (!k) { detKey = ''; setRRows([]); $('petRows').replaceChildren(); $('petRows').hidden = true; $('detRows').replaceChildren(); $('formRows').replaceChildren(); $('viewRows').replaceChildren(); $('viewRows').hidden = true; $('formField').hidden = true; $('matRows').replaceChildren(); panelVis(); return; }
  const spec = detSpec(), key = `${k}|${LANG}`;
  if (key !== detKey) {
    detKey = key;
    $('detRows').replaceChildren(...spec.map((sp) => {
      const row = document.createElement('div'); row.className = sp.opts ? 'dimrow opt' : 'dimrow num';
      const lab = document.createElement('label'); lab.textContent = L(sp.ko, sp.en) + (sp.unit === '°' ? ' °' : ''); row.append(lab);
      if (R_KEYS.includes(sp.k)) { row.className = 'dimrow'; lab.textContent = L('모서리 R', 'Corner R'); }
      if (sp.opts) {
        const sw = MAT_KEYS.includes(sp.k), seg = document.createElement('div'); seg.className = sw ? 'seg matsw' : sp.opts.length > 4 || sp.opts.reduce((n, o) => n + L(o[1], o[2]).length, 0) > 18 ? 'seg wrap' : 'seg'; seg.dataset.det = sp.k; // many or long choices wrap onto a second line as chips; materials as round swatches
        for (const [v, ko, en] of sp.opts) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; const fi = FORM_KEYS.includes(sp.k) && FORM_IC[v]; if (fi) { b.innerHTML = `<svg class="formic" viewBox="0 0 24 24" aria-hidden="true">${FORM_IC[v]}</svg>`; const t = document.createElement('span'); t.textContent = L(ko, en); b.append(t); b.classList.add('hasic'); } else if (sw) { const d = document.createElement('i'); d.className = 'mdot'; d.dataset.m = ['solid', 'same', 'mock', 'plain', 'plastic', 'matte'].includes(String(v)) ? 'solid' : String(v); const t = document.createElement('span'); t.textContent = L(ko, en); b.append(d, t); } else b.textContent = L(ko, en); seg.append(b); }
        row.append(seg);
      } else if (sp.col) { // a color of its own: the system picker, its code beside it
        const c = document.createElement('input'); c.type = 'color'; c.className = 'detcol'; c.dataset.det = sp.k; c.setAttribute('aria-label', L(sp.ko, sp.en));
        const t = document.createElement('input'); t.type = 'text'; t.className = 'dethex'; t.dataset.det = sp.k; t.maxLength = 7; t.spellcheck = false; t.setAttribute('aria-label', L(sp.ko, sp.en) + ' HEX');
        row.className = 'dimrow num dcolrow'; row.append(c, t);
      } else {
        const r = document.createElement('input'); r.type = 'range'; r.min = sp.min; r.max = sp.max; r.step = sp.step; r.dataset.det = sp.k; r.setAttribute('aria-label', L(sp.ko, sp.en));
        const n = document.createElement('input'); n.type = 'number'; n.min = sp.min; n.max = sp.max; n.step = sp.step; n.dataset.det = sp.k; n.inputMode = 'decimal'; n.setAttribute('aria-label', L(sp.ko || sp.k, sp.en || sp.ko || sp.k));
        row.append(r, n);
      }
      if (FORM_KEYS.includes(sp.k) && sp.opts) row.dataset.form = '1';
      row.dataset.k = sp.k;
      return row;
    }));
    setRRows([...$('detRows').children].filter((r) => R_KEYS.includes(r.dataset.k)));
    const fr = [...$('detRows').children].filter((r) => r.dataset.form).slice(0, 1); $('formRows').replaceChildren(...fr); { const pr = [...$('detRows').children].filter((r) => r.dataset.k === 'petv'); $('petRows').replaceChildren(...pr); $('petRows').hidden = !pr.length; } { const vr = [...$('detRows').children].filter((r) => r.dataset.k === 'cview'); for (const r of vr) { const sg = r.querySelector('.seg'); sg.className = 'seg full'; sg.style.gridTemplateColumns = `repeat(${sg.children.length}, minmax(0, 1fr))`; sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', r.querySelector('label').textContent); } $('viewRows').replaceChildren(...vr); $('viewRows').hidden = !vr.length; } /* the part of the car looked at: right under its type, both in view together */ /* who uses a pet product: with the person, in the person tab */ // the form (shape) row goes to the top of the tab
    $('matRows').replaceChildren(...[...$('detRows').children].filter((r) => MAT_KEYS.includes(r.dataset.k)).sort((a, b) => !['fmat', 'fcol', 'stemCol', 'partCol', 'rtop', 'anodR', 'meshD', 'imgT', 'glOp', 'glFrost'].includes(b.dataset.k) - !['fmat', 'fcol', 'stemCol', 'partCol', 'rtop', 'anodR', 'meshD', 'imgT', 'glOp', 'glFrost'].includes(a.dataset.k))); // the materials: just above the color, the product's own first
    { const fx = [...$('detRows').children].find((r) => r.dataset.k === 'fhex'), src = fx && [...$('detRows').children, ...$('matRows').children].find((r) => FHEX_KEYS.includes(r.dataset.k) && r.querySelector('[data-v="custom"]')); if (fx && src) src.after(fx); } // the picked color right under the row that asked for it
    { const mr = [...$('matRows').children]; for (const r of mr) { const lb = r.querySelector('label'); if (lb && ['재질', 'Material'].includes(lb.textContent.trim())) { if (mr.length > 1) lb.textContent = L('제품 재질', 'Product material'); else lb.hidden = true; } } } // a row called just 'Material': alone under the 'Material' heading the heading says it; beside a frame's material it is the product's own
  }
  { const on = !!k && (dv('mat') === 'img' || dv('fin') === 'img') && spec.some((x) => x.k === 'imgT'); $('matImg').hidden = !on; $('matImgName').textContent = MAT_IMG.name || L('타일처럼 반복돼요', 'repeated like tiles'); $('matImgDel').hidden = !MAT_IMG.name; } // your own material picture: put in here, repeated over the product
  $('formField').hidden = !$('formRows').children.length; $('matField').style.setProperty('--prodc', '#' + new THREE.Color(prodCol()).getHexString());
  panelVis(); // only a form to pick: nothing left for the detail sizes
  const rowsIn = (sel) => [...$('detRows').querySelectorAll(sel), ...$('rRows').querySelectorAll(sel), ...$('formRows').querySelectorAll(sel), ...$('matRows').querySelectorAll(sel), ...$('petRows').querySelectorAll(sel), ...$('viewRows').querySelectorAll(sel)];
  for (const sp of spec) {
    if (sp.show) for (const r of rowsIn(`.dimrow[data-k="${sp.k}"]`)) r.hidden = !sp.show(); // a row that only applies with another choice
    const v = dv(sp.k);
    if (sp.opts) for (const b of rowsIn(`[data-det="${sp.k}"] button`)) b.setAttribute('aria-pressed', String(String(v) === b.dataset.v));
    else for (const el of rowsIn(`input[data-det="${sp.k}"]`)) if (document.activeElement !== el) el.value = sp.col && el.type === 'text' ? String(v).toUpperCase() : v;
  }
  { const cu = (k === 'office' || k === 'chair') && dv('cush') === 'on' ? (S.det && S.det._cu) || 0 : 0, h0 = Math.round(S.h - cu); // a cushion: the seat as made and where you sit on it, side by side
    $('detSub').textContent = cu ? L(`좌판 ${h0}mm · 방석 포함 ${Math.round(S.h)}mm`, `seat ${h0} mm · with cushion ${Math.round(S.h)} mm`) : k === 'office' ? L(`좌면 ${S.h}mm`, `seat ${S.h} mm`) : ''; }
  $('detHint').textContent = k === 'office' ? L('좌면 높이(H)는 가스 실린더 최저~최고 안에서 이 사람에게 맞게 정해져요. 바퀴가 커지면 다리만 올라가요.', 'The seat (H) is set for this person within the gas lift’s lowest to highest. Bigger casters raise only the base.')
    : k === 'headphone' ? L('W·D·H는 전체 크기, 여기서는 귀마개와 머리띠를 따로 정해요.', 'W, D and H are the overall size; set the ear cushions and the headband here.')
    : k === 'glasses' || k === 'sunglasses' ? L('렌즈와 테로 앞면의 폭(W)·높이(H)가 정해져요. 깊이(D)는 다리 길이예요. 콧등에 얹히고 다리는 귀에 걸려요.', 'The lenses and rims set the front’s width (W) and height (H); D is the temple length. It rests on the nose, the temples over the ears.')
    : /^snowman/.test(k) ? (() => { const b = snowBalls(), top = b.t > 0 ? L(` 맨 위 공은 윗부분을 ${Math.round(b.t)}mm 깎아 평면 지름 약 ${Math.round(b.flatTop)}mm예요.`, ` The top ball's top is cut ${Math.round(b.t)} mm: a flat about ${Math.round(b.flatTop)} mm across.`) : ''; return (b.c > 0 ? L(`1단 공 밑을 ${Math.round(b.c)}mm 평평하게 깎아 세워요. 바닥 평면 지름 약 ${Math.round(b.flat)}mm (0이면 동그란 그대로).`, `The bottom ball is cut ${Math.round(b.c)} mm flat to stand on: a base about ${Math.round(b.flat)} mm across (0 leaves it round).`) : L('1단 공 밑이 동그란 그대로예요. 바닥 깎기를 주면 평평하게 서요.', 'The bottom ball is left round; give it a base cut to stand flat.')) + top; })()
    : k === 'propS' ? (() => { const c = sphereCut(), t = sphereCutTop(), fw = (x) => Math.round(S.w * Math.sqrt(Math.max(0, 1 - (1 - (2 * x) / S.h) ** 2))), hh = Math.round(S.h - c - t);
        if (!c && !t) return L('완전한 구예요. 바닥 깎기를 주면 평평하게 서요.', 'A whole ball; give it a base cut to stand flat.');
        return L(`H ${S.h}mm 공을 ${c ? `밑 ${Math.round(c)}mm(평면 지름 약 ${fw(c)}mm)` : ''}${c && t ? ', ' : ''}${t ? `위 ${Math.round(t)}mm(평면 지름 약 ${fw(t)}mm)` : ''} 깎았어요. 실제 높이 ${hh}mm.`, `The ${S.h} mm ball is cut ${c ? `${Math.round(c)} mm underneath (a flat about ${fw(c)} mm across)` : ''}${c && t ? ' and ' : ''}${t ? `${Math.round(t)} mm on top (about ${fw(t)} mm across)` : ''}: ${hh} mm tall.`); })()
    : ['desk', 'standing', 'dining', 'bar', 'coffee'].includes(k) ? L('다리 높이는 전체 높이(H)에서 상판 두께를 뺀 값이에요.', 'The legs are the overall height (H) less the top.')
    : ''; // the rest need no note
  $('detHint').hidden = !$('detHint').textContent;
}
{ const a = document.querySelector('.hud-acts'), more = () => a.classList.toggle('more', a.scrollWidth - a.clientWidth - a.scrollLeft > 4); a.addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe(a); new MutationObserver(more).observe(a, { subtree: true, attributes: true, childList: true, characterData: true }); } // fades at the right edge while buttons are hidden off it

/* the kitchen picks and their sizes, and the outlined sizes' key */
function syncKit() {
  const show = !isFurniture() && S.mode !== 'compare' && S.place !== 'head' && S.place !== 'back' && KIT_SLOTS.some(([k]) => kitOkFor(k)), k = kitSlot();
  $('kitRows').hidden = !show;
  if (show) {
    for (const b of $('kitSeg').children) { const v = b.dataset.v; b.hidden = builtIn() ? v === 'under' : v === 'built'; b.disabled = !!v && !kitOkFor(v); b.setAttribute('aria-pressed', String(v === (k || ''))); }
    $('kitUpRow').hidden = !k || k === 'util'; $('kitPrepRow').hidden = k !== 'top'; $('kitGapRow').hidden = k !== 'gap' && k !== 'util'; $('kitSideRow').hidden = k !== 'end'; $('kitStackRow').hidden = k !== 'util';
    if (k === 'gap' || k === 'util') $('kitGapLab').textContent = k === 'util' ? L('세탁기~벽 틈', 'Washer to wall') : L('하부장~냉장고 틈', 'Cabinet to fridge');
    for (const [id, v] of [['kitUp', kitUp()], ['kitPrep', kitPrep()], ['kitGap', kitGap()], ['kitSide', kitSide()]]) for (const e of [id, id + 'n']) if (document.activeElement !== $(e)) $(e).value = Math.round(v * 1000);
    for (const b of $('kitStack').children) b.setAttribute('aria-pressed', String(b.dataset.v === (kitStack() ? 'on' : 'off')));
    $('kitHint').textContent = !k ? L('제품을 주방 안에 두고 상부장·싱크대·냉장고 사이 여유를 mm로 봐요.', 'Set the product in a kitchen and read the room round it in mm.')
      : { top: L('개수대 · 조리대 · 가열대가 한 줄이에요. 뚜껑을 다 열었을 때 상부장에 닿는지 점선 상자로 보여줘요.', 'Sink, worktop and hob in a row. The dashed box is the lid fully open.'), under: L('싱크대 하부장 문을 열고 안에 둬요. 싱크볼·배수관 아래 높이와 뒤 배관까지 깊이를 봐요.', 'In the cabinet under the sink, doors open: the height under the bowl and drain, the depth to the pipes.'), end: L('하부장 끝 바닥에 둬요. 하부장과 간격, 조리대와 높이 차를 봐요.', 'On the floor at the end of the run: the gap to the cabinets and the height against the worktop.'), gap: L('하부장과 냉장고 사이 틈에 둬요. 틈새 폭을 줄이면서 양옆 여유를 봐요.', 'In the gap between the cabinets and the fridge: narrow it and watch the room each side.'), built: S.look === 'oven' ? L('하부장 한 칸에 오븐을 넣고 위에 가열대를 둬요. 칸 폭·상판 밑 높이·깊이를 봐요.', 'The oven in a base cabinet slot, the hob over it: the slot width, the height under the worktop, the depth.') : L('싱크대 옆 하부장 한 칸에 넣어요. 칸 폭·상판 밑 높이·깊이를 봐요.', 'In a base cabinet slot beside the sink: the slot width, the height under the worktop, the depth.'), util: L('다용도실: 세탁기(위에 건조기)와 벽 사이 틈에 둬요.', 'Utility room: in the gap between the washer (a dryer on it) and the wall.') }[k];
  }
  { const l = ovList(), on = l.length > 0, sh = l.filter(ovIsOn), a = sh.length ? ovAvg(sh) : null, avgOn = S.ovAvg !== false; if (document.activeElement !== $('ovIn')) $('ovIn').value = S.ovText || ''; $('ovAvg').checked = avgOn; $('ovClr').disabled = !S.ovText; $('ovEx').hidden = !ovEx() || !!S.ovHide; $('ovHide').textContent = S.ovHide ? L('켜기', 'Turn on') : L('끄기', 'Turn off'); $('ovHide').setAttribute('aria-pressed', String(!S.ovHide)); $('ovBody').hidden = !!S.ovHide;
    $('ovAll').hidden = !on; $('ovAll').textContent = sh.length ? L('모두 끄기', 'Hide all') : L('모두 켜기', 'Show all');
    const row = (u, col, b, i, lit) => `<div class="${lit ? '' : 'off'}"><button type="button" class="ovtg" data-ov="${i}" aria-pressed="${lit}" aria-label="${ovEsc(u.n)} ${lit ? L('끄기', 'hide') : L('켜기', 'show')}" style="--c:#${col.toString(16).padStart(6, '0')}"></button>${b ? `<b>${ovEsc(u.n)}</b>` : ovEsc(u.n)}<span>${u.w}×${u.d}×${u.h}</span></div>`;
    $('ovLeg').innerHTML = on ? l.map((u, i) => row(u, OV_COL[i % OV_COL.length], false, i, ovIsOn(u))).join('') + (a ? row(a, 0xe0561a, true, 'avg', avgOn) : '') + ((S.ovText || '').trim().split(/\n/).filter((x) => x.trim()).length > l.length ? `<div class="muted">${L('읽지 못한 줄이 있어요 · 이름 W×D×H 형식으로 적어 주세요', 'Some lines could not be read · write name W×D×H')}</div>` : '') : ''; }
}
