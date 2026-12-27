
/* ---------- pose and ergonomic checks ---------- */
/* the person stands (or sits) at rest until Play: then reaches, presses, types or pulls, and stays there */
const heldFast = () => S.place === 'hand' && S.source === 'box' && !!S.plan && (['box', 'tube', 'hug'].includes(S.plan.kind) || S.look === 'ball'); // what would fall if let go (a ball, a parcel, a ring): the hands are on it from the start and stay on it
const effReach = () => (S.mode === 'use' && (heldFast() || (S.plan && S.plan.hoopBall)) ? 1 : S.source === 'box' && holder.userData.inst && S.mode === 'use' ? 1 : S.mode === 'use' && anim.played && S.place === 'hand' && S.plan && S.plan.kind === 'hang' && S.A && !S.A.seated ? 1 /* hung from the hand already: it swings, it does not fly in through the thigh */ : S.mode === 'use' && !carried() && !anim.played && anim.phase === 'idle' ? 0 : anim.reach);
const anim = { played: false, reach: 1, pour: 0, fill: 0, lift: 0, open: 0, drink: 0, wave: 0, dry: 0, sweep: 0, sweepB: 0, show: 0, osc: 0, phase: 'idle', t: 0 };

function isFlat(P) { return S.shape === 'box' && S.source === 'box' && Math.min(P.W, P.D) / Math.max(P.W, P.D) < 0.35; }
const roundGrip = () => S.source === 'box' && (['cyl', 'cup', 'sphere'].includes(S.shape) || S.look === 'lightstick' || S.look === 'racket' || S.look === 'dryer' || S.look === 'tapegun' || S.look === 'syringe' || !!GRIP_LAYS[S.look] || S.look === 'comb' || S.look === 'hmirror' || S.look === 'mic' || S.look === 'trophy' || S.look === 'spray' || (['jar', 'pump', 'cream', 'lipstick'].includes(S.look) && dv('form') !== 'cube'));
/* the width the fingers close around */
function gripSize(P) {
  if (S.shape === 'cup') return P.W * (S.style === 'latte' ? 0.72 : S.style === 'glass' ? 0.92 : 1);
  if (S.source === 'box' && S.look === 'lightstick') return P.W * 0.42; // the handle, not the globe
  if (S.source === 'box' && S.look === 'dryer') return dryerLay(P.W, P.D, P.H).hw;
  if (S.source === 'box' && S.look === 'tapegun') return tapegunLay(P.W, P.D, P.H).hw;
  if (S.source === 'box' && (S.look === 'syringe' || GRIP_LAYS[S.look])) return (GRIP_LAYS[S.look] || syringeLay)(P.W, P.D, P.H).hw;
  if (S.source === 'box' && (S.look === 'comb' || S.look === 'hmirror')) return handLay(S.look, S.style, P.W / S.scale, P.D / S.scale, P.H / S.scale).hw * S.scale; // the handle, not the head
  if (S.source === 'box' && (S.look === 'mic' || S.look === 'trophy' || S.look === 'walkie')) return heldStem(P).w;
  if (S.source === 'box' && S.look === 'racket') return 0.03 * S.scale;
  if (S.source === 'box' && (S.look === 'rose' && S.style !== 'b100' || S.look === 'balloon' || S.look === 'flask') && holder.userData.stemR) return 2 * holder.userData.stemR * S.scale; // the stems, not the flowers
  if (S.source === 'box' && S.look === 'tocup') return P.W * 0.86; // a tapered cup: held round its middle
  if (S.source === 'box' && S.look === 'hfan') return 0.014 * S.scale; // the ribs' foot
  if (roundGrip()) return P.W;
  return isFlat(P) ? Math.max(P.W, P.D) : (P.W + P.D) / 2;
}

const castInfo = (A, add) => { const pr = limbProfiles(A, PERSONAS[S.persona]), st = S.style;
  if (st === 'leg') add(L('착용', 'Worn'), L(`오른쪽 정강이~발 · 종아리 둘레 약 ${mmi(2 * Math.PI * profAt(pr.leg[1], 0.3))}mm에 맞춰 감아요 · 발은 보행용 깁스 신발`, `Right shin to foot · wound to a calf about ${mmi(2 * Math.PI * profAt(pr.leg[1], 0.3))} mm round · a walking boot over the foot`), 'info');
  else if (st === 'head') add(L('착용', 'Worn'), L(`이마 위부터 정수리까지 거즈를 감아요 · 머리둘레 약 ${mmi(2.5 * A.headH)}mm`, `Gauze wound from the brow over the crown · head about ${mmi(2.5 * A.headH)} mm round`), 'info');
  else add(L('착용', 'Worn'), L(`오른쪽 팔꿈치 아래~손목 · 팔뚝 둘레 약 ${mmi(2 * Math.PI * profAt(pr.arm[1], 0.5))}mm에 맞춰 감아요 · 팔을 몸 앞에 들고 있어요`, `Right forearm, elbow to wrist · wound to a forearm about ${mmi(2 * Math.PI * profAt(pr.arm[1], 0.5))} mm round · the arm held in front`), 'info'); };
function gripCheck(P, A) {
  const span = A.span, flat = isFlat(P), round = roundGrip(), g = gripSize(P), who = pLabel(PERSONAS[S.persona]);
  const okLim = (flat ? 0.4 : round ? 0.38 : 0.3) * span, maxLim = (flat ? 0.5 : 0.48) * span;
  const what = round ? L('지름', 'Diameter') : flat ? L('폭', 'Width') : L('단면', 'Section');
  let level, text;
  if (g <= okLim) { level = 'good'; text = L(`${what} ${mmi(g)}mm · 한 손에 편하게 쥐어요`, `${what} ${mmi(g)} mm · fits one hand comfortably`); }
  else if (g <= maxLim) { level = 'warn'; text = flat ? L(`${what} ${mmi(g)}mm · 손을 넓게 벌려야 쥐어요`, `${what} ${mmi(g)} mm · the hand has to open wide`) : L(`${what} ${mmi(g)}mm · 손가락이 다 감기지 않아요`, `${what} ${mmi(g)} mm · the fingers don't close around it`); }
  else { level = 'bad'; text = L(`${what} ${mmi(g)}mm · 한 손으로 잡기 어려워요`, `${what} ${mmi(g)} mm · hard to hold in one hand`); }
  if (S.shape === 'cup' && S.style !== 'glass' && level !== 'good') { level = 'info'; text += L(' · 보통 손잡이로 들어요', ' · usually held by the handle'); }
  let sug = null;
  if (level === 'warn' || level === 'bad') {
    const tmm = Math.floor((okLim * 1000) / 5) * 5;
    sug = {
      key: `grip:${S.persona}:${mmi(g)}`, level, label: L('적용', 'Apply'),
      text: L(`${what}을 ${mmi(g)}→${tmm}mm로 줄이면 ${who} 손에도 감겨요.`, `At ${tmm} mm (now ${mmi(g)}) it fits this ${who.toLowerCase()}'s hand.`),
      apply: () => {
        const k = tmm / mmi(g);
        if (S.source === 'model') S.scale *= k;
        else if (roundBase()) { S.w = Math.round(S.w * k); S.d = S.w; }
        else if (flat) { if (S.w >= S.d) S.w = Math.round(S.w * k); else S.d = Math.round(S.d * k); }
        else { S.w = Math.round(S.w * k); S.d = Math.round(S.d * k); }
      },
    };
  }
  return { level, text, sug };
}
/* cups: how many fingers go through the handle, and roughly how much it holds */
function cupChecks(add) {
  const A = S.A, P = dims(), R = P.W / 2, h = holder.userData.handle;
  if (h) {
    const fw = 2 * A.hd.fingers[1].r[0] + 0.002, n = Math.max(0, Math.floor((h.open * S.scale) / fw));
    const want = S.style === 'latte' ? 1 : 2;
    add(L('손잡이', 'Handle'), L(`안쪽 높이 ${mmi(h.open * S.scale)}mm · 손가락 ${n}개가 들어가요`, `${mmi(h.open * S.scale)} mm inside · ${n} finger${n === 1 ? '' : 's'} fit`), n >= want ? 'good' : n >= 1 ? 'warn' : 'bad');
  }
  const wall = S.style === 'glass' ? 0.0025 : 0.0045, base = S.style === 'glass' ? 0.012 : 0.009, hh = P.H - base * S.scale;
  const r2 = R - wall, r1 = S.style === 'latte' ? 0.5 * R - wall : S.style === 'glass' ? 0.85 * R - wall : R - wall;
  const ml = Math.round(((Math.PI / 3) * hh * (r1 * r1 + r1 * r2 + r2 * r2) * 1e6) / 10) * 10;
  add(L('용량', 'Capacity'), L(`가득 담으면 약 ${ml}ml`, `about ${ml} ml when full`), 'info');
}
/* rings: size against the person's ring finger */
function ringChecks(out, add, push) {
  const A = S.A, p = PERSONAS[S.persona], who = pLabel(p), cf = fingerCirc(A, p), cr = Math.PI * ringD(S.ringSize), dd = cr - cf, fitN = clamp(ringSizeFor(cf), 1, 30);
  let lv, txt;
  if (dd < -0.6) { lv = 'bad'; txt = L(`손가락보다 ${(-dd).toFixed(1)}mm 작아 끼우기 어려워요`, `${(-dd).toFixed(1)} mm smaller than the finger, it won't go on`); }
  else if (dd > 2.2) { lv = 'warn'; txt = L(`손가락보다 ${dd.toFixed(1)}mm 커서 돌아가요`, `${dd.toFixed(1)} mm larger than the finger, it will spin`); }
  else { lv = 'good'; txt = L('손가락에 맞아요', 'fits the finger'); }
  add(L('반지 호수', 'Ring size'), L(`${S.ringSize}호 · 안둘레 ${cr.toFixed(1)}mm · 약지 둘레 약 ${cf.toFixed(1)}mm(${fitN}호) · ${txt}`, `Size ${S.ringSize} (KR) · inside ${cr.toFixed(1)} mm · ring finger about ${cf.toFixed(1)} mm (size ${fitN}) · ${txt}`), lv);
  if (lv !== 'good') out.sug.push({ key: `ring:${S.persona}:${S.ringSize}`, level: lv, text: L(`${fitN}호로 바꾸면 ${who} 약지에 맞아요.`, `Size ${fitN} fits this ${who.toLowerCase()}'s ring finger.`), label: L('적용', 'Apply'), apply: () => { S.ringSize = fitN; } });
  add(L('밴드 폭', 'Band width'), S.w <= 6 ? L(`${S.w}mm · 손가락을 굽혀도 편해요`, `${S.w} mm · comfortable when the finger bends`) : L(`${S.w}mm · 넓은 밴드는 반 호~한 호 크게 고르세요`, `${S.w} mm · go half to one size up for a wide band`), S.w <= 6 ? 'good' : S.w <= 9 ? 'info' : 'warn');
  if (S.h > 0.2) { const ct = Math.pow(S.h / 6.5, 3); add(L('보석', 'Stone'), L(`지름 ${S.h}mm · 라운드 다이아몬드라면 약 ${ct.toFixed(2)}캐럿 크기`, `${S.h} mm across · about ${ct.toFixed(2)} ct as a round diamond`), 'info'); }
  add(L('손과 비교', 'Against the hand'), L(`바깥지름 ${(ringD(S.ringSize) + 2 * S.d).toFixed(1)}mm · 손 길이 ${mmi(A.hand)}mm`, `Outer diameter ${(ringD(S.ringSize) + 2 * S.d).toFixed(1)} mm · hand length ${mmi(A.hand)} mm`), 'info');
  for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
  out.summary = out.checks[0].v;
  return out;
}

/* a ring or a sheet set down on the desk, measured against the keyboard (keys 19 mm apart, 44 x 13.5 cm), the mouse and the screen */
function deskItemChecks(out, add, P) {
  const A = S.A;
  if (S.shape === 'ring') {
    const o = ringD(S.ringSize) + 2 * S.d;
    add(L('반지 호수', 'Ring size'), L(`${S.ringSize}호 · 안지름 ${ringD(S.ringSize).toFixed(1)}mm · 바깥지름 ${o.toFixed(1)}mm`, `Size ${S.ringSize} (KR) · ${ringD(S.ringSize).toFixed(1)} mm inside · ${o.toFixed(1)} mm across`), 'info');
    add(L('키보드와 비교', 'Vs. keyboard'), L(`바깥지름이 키 한 칸(19mm)의 ${(o / 19).toFixed(1)}배 · 마우스(60×110mm)보다 훨씬 작아요`, `${(o / 19).toFixed(1)} keys across (keys are 19 mm apart) · far smaller than the 60×110 mm mouse`), 'info');
    out.summary = L(`책상 위 · ${S.ringSize}호 반지, 바깥지름 ${o.toFixed(1)}mm`, `On the desk · size ${S.ringSize} ring, ${o.toFixed(1)} mm across`);
  } else {
    const kb = Math.round((P.W / 0.44) * 100), scr = Math.round(((P.W * P.D) / (0.52 * 0.296)) * 100);
    add(L('책상 위', 'On the desk'), L(`${mmi(P.W)}×${mmi(P.D)}mm · 키보드 폭(440mm)의 ${kb}% · 24인치 모니터 화면 넓이의 ${scr}%`, `${mmi(P.W)}×${mmi(P.D)} mm · ${kb}% the width of the 440 mm keyboard · ${scr}% the area of a 24-inch screen`), 'info');
    add(L('손과 비교', 'Against the hand'), L(`긴 변 ${mmi(P.D)}mm = 손 길이 ${(P.D / A.hand).toFixed(1)}개 · 짧은 변 ${mmi(P.W)}mm = ${(P.W / A.span).toFixed(1)}뼘`, `Long side ${mmi(P.D)} mm = ${(P.D / A.hand).toFixed(1)} hand lengths · short side ${mmi(P.W)} mm = ${(P.W / A.span).toFixed(1)} spans`), 'info');
    out.summary = L(`책상 위 · ${mmi(P.W)}×${mmi(P.D)}mm, 키보드 폭의 ${kb}%`, `On the desk · ${mmi(P.W)}×${mmi(P.D)} mm, ${kb}% of the keyboard's width`);
  }
  return out;
}
/* a product on the desk, measured against the 24-inch monitor beside it (panel 54 x 32 cm) */
const monitorTxt = (P) => L(`24인치 모니터(540×320mm) 대비 폭 ${Math.round((P.W / 0.54) * 100)}% · 높이 ${Math.round((P.H / 0.32) * 100)}%`, `${Math.round((P.W / 0.54) * 100)}% the width and ${Math.round((P.H / 0.32) * 100)}% the height of a 24-inch monitor (540×320 mm)`);
/* the hand may not reach what it is going for (a short arm, or stood back for a big belly) even leaning in: say so (it stays down) */
/* a hand that cannot get there: how far the thing would have to move, up, down or nearer, for it to be in reach */
function reachHint(E) {
  if (!E || S.mode !== 'use' || S.place === 'hand' || !S.A || !E.checks.some((x) => (x.k === L('손 닿기', 'Reach') || x.k === L('손', 'Reach')) && x.level === 'bad' && /cm/.test(x.v))) return;
  const A = S.A, p0 = PP(), lim = (A.upperArm + A.forearm) * 0.995;
  { const T = E.targetLocal; if (T) { let best = null; // how far the thing would have to move for the hand to get there: up, down or nearer
      for (const f of [0, E.flex || 0]) { const sh = basePose(A, p0, f, 1).shR, h0 = Math.hypot(T.x - sh.x, T.z - sh.z), near = h0 > lim * 0.92 ? h0 - lim * 0.92 : 0, h = h0 - near; // too far out: nearer first (to 92% of the arm), then up or down
        const r = Math.sqrt(lim * lim - h * h), lo = sh.y - r - T.y, hi = sh.y + r - T.y, dy = lo > 0 ? lo + 0.01 : hi < 0 ? hi - 0.01 : 0, c = { near: near > 0.02 && h0 > lim ? near : 0, dy };
        if (!c.near && !c.dy) continue; const cost = (o) => (o.near ? 1 + o.near : 0) + Math.abs(o.dy); if (!best || cost(c) < cost(best)) best = c; }
      const ud = (d) => (d > 0 ? L(`${mmi(d)}mm 더 높으면`, `${mmi(d)} mm higher`) : L(`${mmi(-d)}mm 더 낮으면`, `${mmi(-d)} mm lower`));
      if (best) E.checks.push({ k: L('닿게 하려면', 'To reach it'), v: best.near ? (best.dy ? L(`${mmi(best.near)}mm 더 가깝고 ${ud(best.dy)} 닿아요`, `${mmi(best.near)} mm nearer and ${ud(best.dy)} would be in reach`) : L(`${mmi(best.near)}mm 더 가까이 있어야 닿아요`, `It would need to be ${mmi(best.near)} mm nearer`)) : L(`${ud(best.dy)} 닿아요`, `${ud(best.dy)} would be in reach`) + (best.dy > 0 && S.place === 'floor' ? L(' · 받침대로 올려 보세요', ' · try it on a plinth') : ''), level: 'info' }); } }
}
function bellyReach(E) {
  const A = S.A, back = (S.torsoBack || 0) + (S.bellyPush || 0); S.handShort = false; S.squatD = 0; S.kneel = 0; SQUAT.d = 0; SQUAT.kn = 0; if (!E || !S.plan || (typeof restSit === 'function' && restSit()) || S.mode !== 'use' || S.place === 'hand' || carried()) return;
  if (lyingFlat()) { E.flex = 0; return; } // lying down: nothing is reached for, the back stays on the mat
  if (S.source === 'box' && holder.userData.inst) { E.flex = 0; return; } // an instrument hung on its strap: stand up straight, it comes to the hands
  if (S.source === 'box' && S.look === 'hstick' && !A.seated) { S.squatD = HOCKEY.squat * S.A.H / 1.72; E.flex = HOCKEY.flex; return; }
  if (S.source === 'box' && S.look === 'golfclub' && !A.seated) { S.squatD = GOLF.squat * S.A.H / 1.72; E.flex = GOLF.flex; return; } // a golf club: at address, hinged over the ball // a hockey stick: the ready stance, knees bent and the body over the stick
  const lim = (A.upperArm + A.forearm) * 0.995, f0 = E.flex || 0; let over = 0;
  const p0 = PP(), mf = p0.maxFlex ?? (p0.seated ? 25 : 60), top = Math.max(f0 + 16, Math.min(mf, bodyClearFlex(A, p0, mf))); let seen = false; // lean on, as far as the body clears the product: the point the hand goes to can sit lower than the one the reach was judged by (a lamp's switch under its shade), and a tall person must bow further for it
  if (S.look === 'locker' && E.targetLocal && !A.seated && !p0.seated && E.targetLocal.y > basePose(A, p0, 0, 1).shR.y) { E.flex = 0; return; } // a locker handle above the shoulder: stand straight and stretch up to it, never bow
  const lowDoor = S.look === 'washer' && S.style !== 'top' && dv('wact') === 'load'; // a front loader's door, low on the front: knelt down to, not bowed into
  const bow = () => { for (let f = f0; f <= top; f += 2) { const P = basePose(A, p0, f, 1), g = handGoal(S.plan, -1, P, P.shR); if (!g) { if (S.plan.kind !== 'press') return 'stop'; continue; } seen = true; over = g.W.distanceTo(P.shR) - lim; if (over <= 0) { E.flex = f; if (S.look === 'washer' && S.style === 'top' && dv('wact') === 'load') { const c = E.checks.find((x) => x.k === L('손 닿기', 'Reach')); if (c && c.level === 'bad') { c.v = A.seated ? L(`앉은 채 ${Math.round(f)}° 숙여 통 안에 겨우 닿아요`, `Leaning ${Math.round(f)}° from the seat, just reaching into the tub`) : L(`배를 세탁기 모서리에 대고 ${Math.round(f)}° 숙여야 통 안에 닿아요`, `Leaning ${Math.round(f)}° over, the belly against the rim, to reach into the tub`); c.level = 'warn'; E.verdict = E.checks.some((x) => x.level === 'bad') ? 'bad' : 'warn'; E.summary = c.v; } } return true; } } return false; }; // a top loader: leaning over its rim, belly on it, is how it is used
  let bowF = null; // a low thing the back would have to bow deep for: get down to it with the knees instead, if they can; the bow kept as the fallback
  if (lowDoor && !A.seated && !p0.seated) seen = true; else if (bow()) { if (A.seated || p0.seated || E.flex <= 30 || !S.pressLocal || S.pressLocal.y > 0.85) return; bowF = E.flex; }
  if (seen && f0 > 0 && !lowDoor && bowF == null) for (let f = f0 - 2; f >= 0; f -= 2) { const P = basePose(A, p0, f, 1), g = handGoal(S.plan, -1, P, P.shR); if (g && g.W.distanceTo(P.shR) <= lim) { E.flex = f; return; } } // something high (a shelf above the shoulder): leaning in less, not more, brings it nearer
  if (!seen && A.chair === 'wheel' && S.plan.kind === 'press' && S.pressLocal && (hasControls() || E.checks.some((x) => x.k === L('손 닿기', 'Reach'))) && (!lookAtIt() || S.look === 'thermo')) { seen = true; E.flex = Math.min(top, mf); over = S.pressLocal.distanceTo(basePose(A, p0, E.flex, 1).shR) - lim; } // from a wheelchair nothing brings it in reach: leant as far as it goes, the arm out toward it
  if (!seen && !((lowDoor || S.look === 'shoecab' || S.look === 'cratew') && E.targetLocal && E.targetLocal.y < 0.6 && !A.seated && !p0.seated)) return; // no hand goal standing, but it lies low (the bottom shelf of a rack): still try getting down to it
  if (!A.seated && !p0.seated) { // still short, and it lies low: crouch, bending the knees, with the back no further over than it needs
    const lowF = Math.max(f0, top);
    const dMax = 0.62 * (A.thigh + A.shank); let best = null;
    const downReach = () => { const rc = E.checks.find((x) => x.k === L('손 닿기', 'Reach')); if (rc && rc.level === 'bad') { rc.v = L('몸을 낮추면 손이 닿아요', 'Reached once down low'); rc.level = 'good'; E.verdict = E.checks.reduce((v, x) => (RANK[x.level] > RANK[v] ? x.level : v), 'good'); E.summary = (E.checks.find((x) => x.level === E.verdict) || E.checks[0]).v; } }; // the stand-up verdict no longer holds once down low
    const lowGaze = (f) => { const c = E.checks.find((x) => x.k === L('시선', 'Gaze')); if (!c || !E.targetLocal) return; const d = mmi(basePose(A, p0, f, 1).eye.distanceTo(E.targetLocal)); c.v = L(`몸을 낮춰 눈에서 ${d}mm · 고개를 숙여 내려다봐요`, `${d} mm from the eyes once down · looking down, head bowed`); c.level = 'info'; }; // down low, the eyes come down with the body: the standing figure no longer holds
    const pb = new THREE.Box3(); { const sw = []; product.traverse((o) => { if (o.userData.swingDoor && o.visible) { sw.push(o); o.visible = false; } }); product.updateMatrixWorld(true); human.updateMatrixWorld(true); const wb = mainBox(); sw.forEach((o) => (o.visible = true)); /* a door swung open stands aside: knelt beside, not counted as the cabinet */ for (let i = 0; i < 8; i++) pb.expandByPoint(human.worldToLocal(new V3(i & 1 ? wb.max.x : wb.min.x, i & 2 ? wb.max.y : wb.min.y, i & 4 ? wb.max.z : wb.min.z))); }
    const kneeIn = (P) => P.legs.some((l) => [l.knee, l.knee.clone().lerp(l.ankle, 0.35), l.knee.clone().lerp(l.hip, 0.35)].some((q) => pb.distanceToPoint(q) < 0.1)); // the bent knees (and the leg either side) kept clear of the product: no crouching into a low cabinet
    { const P0 = basePose(A, p0, f0, 1), g0 = handGoal(S.plan, -1, P0, P0.shR); // on the floor (a pet's bowl): down on one knee, the back bent no further than it needs
      if ((g0 ? g0.W.y : E.targetLocal ? E.targetLocal.y : 9) < (lowDoor ? 0.6 : S.look === 'shoecab' || S.look === 'cratew' ? 0.45 : 0.3)) { SQUAT.kn = 1; let kf = null;
        const chestIn = (P) => [P.headCenter, P.shL, P.shR].some((q) => pb.distanceToPoint(q) < 0.08) || [0, 0.2, 0.4, 0.6].some((t) => pb.distanceToPoint(P.neckBase.clone().lerp(P.pelvis, t)) < 0.13); // a tall person on their knees: the chest and head stay out of the cabinet's top
        const footIn = (P) => P.legs.some((l) => [l.ankle, l.ankle.clone().add(new V3(0, -0.04, 0.12))].some((q) => pb.distanceToPoint(q) < 0.04)); // the planted foot beside it, not in it
        for (const ft of [[1.9, 0.95], [2.8, 0.8], [1.9, 0.45], [3.4, 0.3], 'both']) { if (ft === 'both' && kf) break; SQUAT.kf = ft; // the planted foot beside it: ahead, or wider, or nearer, for a broad one
          for (const kz of [0.24, 0.18, 0.12, 0.06, 0]) { SQUAT.kz = kz; // nearer on the knees if it can be, so the back need not go flat
            for (let f = 0; f <= 70; f += 3) { const P = basePose(A, p0, f, 1), g = handGoal(S.plan, -1, P, P.shR); if (g && g.W.distanceTo(P.shR) <= lim) { if (!kneeIn(P) && !footIn(P) && !chestIn(P) && (!kf || f < kf.f - 2)) kf = { f, kz, ft }; break; } } } }
        SQUAT.kn = 0; SQUAT.kz = 0; SQUAT.kf = null;
        if (kf) { S.kneel = 1; S.kneelZ = kf.kz; S.kneelF = kf.ft; E.flex = kf.f; SQUAT.kn = 1; SQUAT.kz = kf.kz; SQUAT.kf = kf.ft; lowGaze(kf.f); SQUAT.kn = 0; SQUAT.kz = 0; SQUAT.kf = null; downReach(); E.checks.push({ k: L('자세', 'Posture'), v: S.look === 'shoecab' ? (kf.ft === 'both' ? L('낮은 칸이라 두 무릎을 꿇어야 닿아요', 'A low shelf: reached kneeling on both knees') : L('낮은 칸이라 한쪽 무릎을 꿇어야 닿아요', 'A low shelf: reached down on one knee')) : lowDoor ? (kf.ft === 'both' ? L('투입구가 낮아 두 무릎을 꿇어야 닿아요', 'The door is low: reached kneeling on both knees') : L('투입구가 낮아 한쪽 무릎을 꿇어야 닿아요', 'The door is low: reached down on one knee')) : kf.ft === 'both' ? L('바닥에 있어 두 무릎을 꿇어야 닿아요', 'On the floor: reached kneeling on both knees') : L('바닥에 있어 한쪽 무릎을 꿇어야 닿아요', 'On the floor: reached down on one knee'), level: 'warn' }); if (RANK.warn > RANK[E.verdict]) E.verdict = 'warn'; return; } } }
    for (let d = 0.05; d <= dMax + 1e-6; d += 0.05) { SQUAT.d = d;
      for (let f = Math.min(f0, 20); f <= lowF; f += 3) { const P = basePose(A, p0, f, 1), g = handGoal(S.plan, -1, P, P.shR); if (g && g.W.distanceTo(P.shR) <= lim) { if (kneeIn(P)) break; const c = (f / 60) ** 2 + (d / dMax) ** 2; if (!best || c < best.c) best = { d, f, c }; break; } } } // the crouch and the bend shared out: neither a stiff-legged bow nor a frog's squat with the back flat
    SQUAT.d = 0;
    if (best) { const { d, f } = best; S.squatD = d; E.flex = f; SQUAT.d = d; lowGaze(f); SQUAT.d = 0; downReach(); E.checks.push({ k: L('자세', 'Posture'), v: bowF != null ? L(`낮아서 무릎을 ${mmi(d)}mm 굽혀 몸을 낮춰요`, `It sits low: the knees bent ${mmi(d)} mm to get down to it`) : L(`무릎을 ${mmi(d)}mm 굽혀 쪼그려 앉아야 닿아요`, `Reached crouching, the knees bent ${mmi(d)} mm`), level: d > 0.2 && bowF == null ? 'warn' : 'info' }); if (d > 0.2 && bowF == null && RANK.warn > RANK[E.verdict]) E.verdict = 'warn'; return; }
  }
  if (bowF != null) { E.flex = bowF; return; } // no room for the knees: bowed to it after all
  if (lowDoor && !A.seated && !p0.seated && bow()) return; // could not get down to it: bowed in as far as it goes
  if (!(over > 0.0005) && E.targetLocal) over = Math.max(0.005, E.targetLocal.distanceTo(basePose(A, p0, top, 1).shR) - lim); // no hand goal was found at all: the shortfall from the shoulder
  S.handShort = true; if (E.checks.some((x) => x.k === L('손 닿기', 'Reach') && x.level === 'bad')) return; /* the reach check already says it falls short: not said twice with another number */ E.checks = E.checks.filter((x) => x.k !== L('손 닿기', 'Reach')); /* nor "lean so far to reach" beside it */ const gapMm = mmi(over); E.checks.unshift({ k: L('손', 'Reach'), v: back >= 0.003 ? L(`배 때문에 뒤로 물러나 손이 ${gapMm}mm 모자라 닿지 않아요`, `Stood back for the belly, the hand falls ${gapMm} mm short`) : L(`팔을 뻗어도 손이 ${gapMm}mm 모자라 닿지 않아요`, `Even at full stretch the hand falls ${gapMm} mm short`), level: 'bad' }); E.verdict = 'bad'; E.summary = E.checks[0].v;
}
/* a full-length mirror: which part of the body the eye sees in it. Side on, the eye's ray to the glass bounces to the body; equally, a straight line from the eye to the body's reflection must cross the glass */
function fmirSee(A, b0, lay) {
  human.updateMatrixWorld(true); holder.updateMatrixWorld(true);
  const B = lay.B, T = lay.T, E = holder.worldToLocal(human.localToWorld(b0.eye.clone())), dz = T.z - B.z, dy = T.y - B.y, len = Math.hypot(dz, dy), nz = -dy / len, ny = dz / len;
  const sees = (y) => {
    const P = holder.worldToLocal(human.localToWorld(new V3(0, y, b0.eye.z))), k = 2 * ((P.z - B.z) * nz + (P.y - B.y) * ny), Rz = P.z - k * nz, Ry = P.y - k * ny; // the body point, reflected in the glass's line
    const ez = Rz - E.z, ey = Ry - E.y, den = ez * dy - ey * dz; if (Math.abs(den) < 1e-9) return false;
    const s = ((B.z - E.z) * ey - (B.y - E.y) * ez) / den; return s >= 0 && s <= 1;
  };
  let lo = null, hi = null; for (let y = 0; y <= A.H + 1e-6; y += 0.005) if (sees(Math.min(y, A.H))) { if (lo == null) lo = y; hi = Math.min(y, A.H); }
  return { lo, hi };
}
function fmirChecks(A, b0, add, push) {
  const lay = holder.userData.fmir; if (!lay) return;
  const full = (v) => v.lo != null && v.lo <= 0.015 && v.hi >= A.H - 0.015, v = fmirSee(A, b0, lay), t0 = +dv('tilt') || 0;
  if (full(v)) { add(L('전신', 'Whole body'), L('머리부터 발끝까지 다 비쳐요', 'Head to toe, all of you shows in it'), 'good'); return; }
  const miss = []; if (v.lo == null) miss.push(L('몸이 거울에 비치지 않아요', 'The body does not show in it at all'));
  else { if (v.lo > 0.015) miss.push(L(`바닥에서 ${mmi(v.lo)}mm까지(발${v.lo > 0.45 ? '·무릎' : ''})는 안 비쳐요`, `The lowest ${mmi(v.lo)} mm (the feet${v.lo > 0.45 ? ', the knees' : ''}) don't show`)); if (v.hi < A.H - 0.015) miss.push(L(`머리 위 ${mmi(A.H - v.hi)}mm가 잘려요`, `The top ${mmi(A.H - v.hi)} mm of the head is cut off`)); }
  add(L('전신', 'Whole body'), miss.join(' · '), 'warn');
  const easel = dv('stand') !== 'swing'; let best = null;
  for (let t = easel ? 3 : -15; t <= 25; t++) if (full(fmirSee(A, b0, fmirLay(S.w / 1000, S.h / 1000, t))) && (best == null || Math.abs(t - t0) < Math.abs(best - t0))) best = t;
  if (best != null) push(`fm-tilt:${S.persona}:${t0}`, 'warn', L(`거울 각도를 ${t0}→${best}°로 하면 머리부터 발끝까지 비쳐요.`, `At ${best}° (now ${t0}°) it shows you head to toe.`), L('적용', 'Apply'), () => { S.det = { ...S.det, tilt: best }; detApply0(); });
  else { const need = Math.ceil((A.H / 2 + 2 * lay.ft + 0.12) * 20) * 50; if (need > S.h) push(`fm-h:${S.persona}:${S.h}`, 'warn', L(`거울은 키의 절반보다 길어야 해요 · 높이를 ${S.h}→${need}mm로 하면 다 비쳐요.`, `A mirror must be over half your height · ${need} mm tall (now ${S.h}) shows it all.`), L('적용', 'Apply'), () => { S.h = need; detApply0(); }); }
}
/* a T-shirt on the wall: how it would sit on this person — the shoulder seams against the shoulders, the hem against the hips */
function teeChecks(A, add, push) {
  const t = holder.userData.tee; if (!t) return;
  const bi = 2 * A.shoulderHalf, d = t.Sh - bi, hem = A.shoulderY + 0.02 - t.Lg, crotch = A.hipY - 0.04;
  add(L('치수', 'Measurements'), L(`${(dv('tsize') || 'auto') === 'auto' ? `${/^\d/.test(t.size) ? '키즈 ' : ''}${t.size} (사람에 맞게) · ` : ''}가슴단면 ${mmi(t.C)}mm · 총장 ${mmi(t.Lg)}mm · 어깨 ${mmi(t.Sh)}mm`, `${(dv('tsize') || 'auto') === 'auto' ? `${/^\d/.test(t.size) ? 'Kids ' : ''}${t.size} (fits the person) · ` : ''}Chest ${mmi(t.C)} mm across · ${mmi(t.Lg)} mm long · shoulders ${mmi(t.Sh)} mm`), 'info');
  const slv = d < 0.02 ? 'warn' : 'good';
  add(L('어깨', 'Shoulders'), d < 0.02 ? L(`어깨너비(${mmi(bi)}mm)보다 좁아 어깨가 껴요`, `Narrower than the shoulders (${mmi(bi)} mm): tight`) : d < 0.1 ? L(`어깨선이 어깨 끝에 맞아요 · 어깨너비 ${mmi(bi)}mm`, `The seams sit on the shoulder points · shoulders ${mmi(bi)} mm`) : L(`어깨선이 팔 쪽으로 ${mmi((d - 0.06) / 2)}mm 내려와요 · 드롭숄더`, `The seams drop ${mmi((d - 0.06) / 2)} mm down the arms · dropped shoulders`), slv);
  add(L('기장', 'Length'), hem > A.hipY + 0.06 ? L(`입으면 밑단이 ${mmi(hem)}mm 높이 · 허리 근처라 크롭 느낌이에요`, `Worn, the hem is ${mmi(hem)} mm up, near the waist: cropped`) : hem > crotch ? L(`입으면 밑단이 ${mmi(hem)}mm 높이 · 골반에 걸쳐요`, `Worn, the hem is ${mmi(hem)} mm up, at the hips`) : hem > crotch - 0.12 ? L(`입으면 밑단이 ${mmi(hem)}mm 높이 · 엉덩이를 덮어요`, `Worn, the hem is ${mmi(hem)} mm up, over the seat`) : L(`입으면 밑단이 ${mmi(hem)}mm 높이 · 허벅지까지 내려와 롱 기장이에요`, `Worn, the hem is ${mmi(hem)} mm up, down the thighs: long`), 'info');
  if (slv === 'warn') { const order = Object.keys(TEE_SIZES), i = order.indexOf(t.size), up = order.slice(i + 1).find((k) => teeLay(k).Sh - bi >= 0.03); if (up) push(`tee-size:${S.persona}:${t.size}`, 'warn', L(`${up} 사이즈면 어깨가 편해요.`, `Size ${up} fits the shoulders.`), L('적용', 'Apply'), () => { S.det = { ...S.det, tsize: up }; detApply0(); }); }
}
/* a bed: sitting on its edge (the mattress top against the back of the knee), lying on it (its length against the height), and room across */
function bedChecks(A, add, push) {
  const b = holder.userData.bed; if (!b) return;
  const k = S.scale, top = b.top * k, d = top - A.popliteal, old = /^elder/.test(S.persona);
  const lv = d < -0.1 ? (old ? 'warn' : 'info') : d > 0.08 ? 'info' : 'good';
  add(L('걸터앉기', 'Sitting on the edge'), d < -0.1 ? L(`매트리스 윗면 ${mmi(top)}mm · 오금보다 ${mmi(-d)}mm 낮아 일어서기 힘들어요${old ? ' · 어르신에겐 부담돼요' : ''}`, `Mattress top ${mmi(top)} mm · ${mmi(-d)} mm below the back of the knee: hard to get up${old ? ', hard for an older person' : ''}`) : d > 0.08 ? L(`매트리스 윗면 ${mmi(top)}mm · 오금보다 ${mmi(d)}mm 높아 발이 바닥에 잘 안 닿아요`, `Mattress top ${mmi(top)} mm · ${mmi(d)} mm above the back of the knee: the feet barely reach the floor`) : L(`매트리스 윗면 ${mmi(top)}mm · 오금 높이와 비슷해 앉고 일어서기 편해요`, `Mattress top ${mmi(top)} mm · about knee-crease height: easy to sit and stand`), lv);
  if (lv !== 'good' && !b.mat) { const want = Math.round(clamp((A.popliteal / k - b.mt) * 1000, 50, 500) / 10) * 10; if (want !== Math.round(b.fh * 1000)) push(`bed-fh:${S.persona}:${Math.round(b.fh * 1000)}`, lv, L(`프레임 높이를 ${Math.round(b.fh * 1000)}→${want}mm로 하면 걸터앉기 편해요.`, `A ${want} mm frame (now ${Math.round(b.fh * 1000)}) suits sitting on the edge.`), L('적용', 'Apply'), () => { S.det = { ...S.det, fh: want }; detApply0(); }); }
  const len = b.ml * k, need = A.H + 0.2;
  add(L('길이', 'Length'), len >= need ? L(`매트리스 ${mmi(len)}mm · 키 + ${mmi(len - A.H)}mm라 누워도 발이 안 나와요`, `Mattress ${mmi(len)} mm · height + ${mmi(len - A.H)} mm: the feet stay on it`) : L(`매트리스 ${mmi(len)}mm · 키 + 200mm(${mmi(need)}mm)보다 짧아 발이 끝에 닿거나 나와요`, `Mattress ${mmi(len)} mm · shorter than height + 200 mm (${mmi(need)} mm): the feet reach the end`), len >= need ? 'good' : 'warn');
  const w = b.mw * k, sh = 2 * A.shoulderHalf;
  add(L('폭', 'Width'), w < 1.3 ? L(`폭 ${mmi(w)}mm · 1인용 · 어깨너비(${mmi(sh)}mm)의 ${(w / sh).toFixed(1)}배라 ${w / sh >= 2.5 ? '뒤척여도 여유 있어요' : '돌아눕기엔 빠듯해요'}`, `${mmi(w)} mm across · for one · ${(w / sh).toFixed(1)}× the shoulders: ${w / sh >= 2.5 ? 'room to turn over' : 'tight to turn over'}`) : L(`폭 ${mmi(w)}mm · 2인이면 한 사람에 ${mmi(w / 2)}mm (어깨너비 ${mmi(sh)}mm)`, `${mmi(w)} mm across · for two, ${mmi(w / 2)} mm each (shoulders ${mmi(sh)} mm)`), w >= 1.3 && w / 2 < sh * 1.7 ? 'info' : w < 1.3 && w / sh < 2.5 ? 'info' : 'good');
}
/* lying on a lounger, a motion bed or in a tent: the length against the body; in a tent a tall body is lain corner to corner */
function planeChecks(A, add) { // economy: the room left to the knees and the screen in front, upright or with the seat in front reclined
  const P = PLANE, me = planeMine(S.w / 1000, S.d / 1000), r = rowSeat(), k = S.scale, B = basePose(A, PP(), r.lean), at = new V3(me.x, 0, me.zb + r.z).multiplyScalar(k);
  const knee = B.legs.reduce((m, l) => (l.knee.z > m.z ? l.knee : m), B.legs[0].knee).clone().add(at), eye = B.eye.clone().add(at);
  const rec = P.rec + (dv('frrec') === 'rec' ? PLANE_REC : 0), zf = (me.zb + P.pitch) * k, py = (P.seat - 0.02) * k, back = (y) => zf - (y - py) * Math.tan(rec) - 0.1 * k / Math.cos(rec); // the seat-in-front's rear face at a height
  const gap = back(knee.y) - knee.z - 0.055 * A.H / 1.72, scr = new V3(me.x * k, py + 0.64 * k * Math.cos(rec), zf - 0.64 * k * Math.sin(rec) - 0.11 * k), sd = eye.distanceTo(scr);
  add(L('무릎 여유', 'Knee room'), gap < 0 ? L(`앞좌석 등받이에 무릎이 ${mmi(-gap)}mm 닿아요`, `The knees press ${mmi(-gap)} mm into the seat back in front`) : L(`앞좌석 등받이까지 ${mmi(gap)}mm`, `${mmi(gap)} mm to the seat back in front`), gap < 0 ? 'bad' : gap < 0.05 ? 'warn' : 'good');
  add(L('화면 거리', 'Screen'), L(`눈에서 앞좌석 화면까지 ${mmi(sd)}mm${dv('frrec') === 'rec' ? ' · 앞좌석이 젖혀져 가까워졌어요' : ''}`, `${mmi(sd)} mm from the eyes to the seat-back screen${dv('frrec') === 'rec' ? ' · nearer with the seat in front reclined' : ''}`), sd < 0.45 ? 'warn' : 'info');
}
function lieChecks(A, add) {
  if (S.source === 'box' && S.look === 'tub') { const k = S.scale, rim = (S.h / 1000) * k, kneeH = A.kneeY, kind = PERSONAS[S.persona]?.kind, sp = S.style === 'spa';
    add(L('욕조 턱', 'Rim height'), kind === 'wheel' ? L(`턱 ${mmi(rim)}mm · 휠체어에서 바로 넘어갈 수 없어요 · 옮겨 앉는 판이나 리프트, 손잡이가 필요해요`, `Rim ${mmi(rim)} mm · no way over it straight from the chair · a transfer bench or lift and grab bars are needed`) : rim > kneeH * 1.05 || kind === 'child' || kind === 'elder' ? L(`턱 ${mmi(rim)}mm · 무릎(${mmi(kneeH)}mm) 높이를 넘어 다리를 들어 넘어가야 해요 · 벽 손잡이나 걸터앉는 자리가 있으면 안전해요`, `Rim ${mmi(rim)} mm · above the knee (${mmi(kneeH)} mm): a leg lifted over it · a grab bar or a seat on the rim makes it safe`) : L(`턱 ${mmi(rim)}mm · 무릎 높이(${mmi(kneeH)}mm) 안쪽이라 넘어가기 쉬워요`, `Rim ${mmi(rim)} mm · under the knee (${mmi(kneeH)} mm): easy to step over`), kind === 'wheel' ? 'bad' : rim > kneeH * 1.05 || kind === 'child' || kind === 'elder' ? 'warn' : 'good');
    add(L('물 깊이', 'Water depth'), L(`앉은 자세 물 높이 약 ${mmi((tubLay().wl - TUB_FL) * k)}mm · 기대어 누우면 어깨까지 잠겨요${sp ? ' · 동작 보기를 누르면 벽의 제트에서 버블이 나와요' : ''}`, `Water about ${mmi((tubLay().wl - TUB_FL) * k)} mm deep · lain back it comes up to the shoulders${sp ? ' · press Play: bubbles from the jets in the walls' : ''}`), 'info'); return; }
  if (tentIn('lie')) { const f = S._tentFit || { a: 0, ok: true }, len = (S.w / 1000) * S.scale;
    add(L('길이', 'Length'), !f.ok ? L(`텐트 길이 ${mmi(len)}mm · 대각선으로 누워도 머리나 발이 벽에 닿아요`, `Tent ${mmi(len)} mm long · even corner to corner the head or feet touch the wall`) : f.a > 0 ? L(`텐트 길이 ${mmi(len)}mm · 키(${mmi(A.H)}mm)보다 짧아 대각선으로 누워요`, `Tent ${mmi(len)} mm long · shorter than the body (${mmi(A.H)} mm): lain corner to corner`) : L(`텐트 길이 ${mmi(len)}mm · 키(${mmi(A.H)}mm)대로 곧게 누워요`, `Tent ${mmi(len)} mm long · the body (${mmi(A.H)} mm) lies straight`), !f.ok ? 'bad' : f.a > 0 ? 'warn' : 'good'); return; }
}
/* a lounger or a motion bed: how far the heels lie from its foot end (z 0), measured once the pose is on the body */
function lieLenCheck(E) {
  if (!E || !(typeof sunLie === 'function' && sunLie())) return;
  { const drop = [L('쥐기', 'Grasp'), L('시선', 'Gaze'), L('윗면 높이', 'Top height')]; if (S.look === 'tub') drop.push(L('크기', 'Size')); E.checks = E.checks.filter((c) => !drop.includes(c.k)); } // lain back on it: no grip, look or reach to judge
  human.updateMatrixWorld(true); holder.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(human), feet = holder.worldToLocal(new V3(0, 0, b.max.z)).z + (S.look === 'tub' ? tubLay().r : 0), lv = feet > 0.005 ? 'warn' : 'good';
  E.checks.push({ k: L('길이', 'Length'), v: feet > 0.005 ? L(`누우면 발이 끝에서 ${mmi(feet)}mm 나와요`, `Lying back, the feet go ${mmi(feet)} mm past the end`) : L(`누우면 발끝에서 끝까지 ${mmi(-feet)}mm 남아요`, `Lying back, ${mmi(-feet)} mm left past the feet`), level: lv }); if (RANK[lv] > RANK[E.verdict]) E.verdict = lv;
}
function evaluate() {
  S.nod = 0; // the head upright unless it is looking down at something (set below)
  const A = S.A, p = PP(), P = dims(), sy = SURF[S.place], who = pLabel(PERSONAS[S.persona]), whoEn = who.toLowerCase(), ok = L('적용', 'Apply');
  const out = { checks: [], sug: [], verdict: 'good', flex: 0, target: null, targetLocal: null, summary: '' };
  const add = (k, v, level) => { out.checks.push({ k, v, level }); if (RANK[level] > RANK[out.verdict]) out.verdict = level; };
  const push = (key, level, text, label, apply, refit = false) => out.sug.push({ key, level, text, label, apply, refit });
  const b0 = basePose(A, p, 0);
  const eyeY = b0.eye.y, shY = b0.shR.y, elY = shY - A.upperArm;
  out.land = { eyeY, shY, elY, eye: b0.eye.clone() };
  if (S.source === 'box' && binLike() && dv('op') === 'pedal' && S.mode === 'use' && !carried()) { if (A.seated) add(L('발 페달', 'Foot pedal'), L('페달은 발로 밟아야 해요 · 휠체어 사용자는 열 수 없어요, 동작 센서형이 맞아요', 'the pedal needs a foot · a wheelchair user cannot open it, a motion-sensor lid suits'), 'bad'); else add(L('발 페달', 'Foot pedal'), S.style === 'ausbin' ? L('발판을 밟으면 투입구 덮개가 안으로 열려요 · 손은 쓰레기만 넣어요', 'the foot presses the plate and the slot\'s flap tips in · the hand only drops the rubbish') : L('오른발로 페달을 밟으면 뚜껑이 열려요 · 두 손이 자유로워요', 'the right foot presses the pedal and the lid opens · both hands stay free'), 'info'); }
  if (typeof washStep === 'function' && !(S.step > 0) && washStep() > 0) add(L('발판', 'Step'), L(`통 안에 손을 넣으려면 ${mmi(washStep())}mm 높이 발판을 딛고 서야 해요 (발판 위에 선 모습으로 보여줘요)`, `Needs a ${mmi(washStep())} mm step to reach into the tub (shown standing on one)`), 'warn');
  if (elevCan()) { const f = rideFit(A); if (!f.b) add(L('타기', 'Getting in'), L('버튼을 누르고 안으로 들어가 문 쪽으로 돌아서요 (동작 보기)', 'Presses, walks in and turns to face the doors (Play)'), 'good');
    else add(L('타기', 'Getting in'), !f.door ? L(`문 폭 ${mmi(f.dw)}mm · 휠체어 폭 ${mmi(f.b.w)}mm라 들어갈 수 없어요`, `The doors are ${mmi(f.dw)} mm wide, the wheelchair ${mmi(f.b.w)} mm: it can't get in`) : !f.car ? L(`휠체어 길이 ${mmi(f.b.l)}mm가 안쪽 깊이 ${mmi(f.cd)}mm에 다 들어가지 않아요`, `The wheelchair is ${mmi(f.b.l)} mm long, the car ${mmi(f.cd)} mm deep: it doesn't fit in`) : f.turn ? L('바로 들어가서 안에서 돌아 나올 수 있어요', 'Rolls in and can turn round inside') : L(`들어갈 수 있지만 안에서 돌 수 없어 뒤로 나와야 해요 · 돌려면 폭과 깊이 모두 ${mmi(f.need)}mm쯤 필요해요 (이 휠체어 모형 기준)`, `Fits, but can't turn round inside and has to back out · turning takes about ${mmi(f.need)} mm both ways (this wheelchair model)`), !f.door || !f.car ? 'bad' : f.turn ? 'good' : 'warn'); }
  if (S.bellyPush > 0.003) { const nm = { table: ['테이블', 'table'], counter: ['조리대', 'counter'], vanity: ['세면대', 'basin'], plinth: ['단상', 'plinth'] }[PL()] || ['상판', 'top']; add(L('배', 'Belly'), L(`배가 ${nm[0]} 모서리에 닿아서 ${mmi(S.bellyPush)}mm 뒤로 물러나 있어요 — 손이 그만큼 멀어져요`, `The belly meets the ${nm[1]}'s edge, so the person is ${mmi(S.bellyPush)} mm further back: the hands reach that much further`), S.bellyPush > 0.04 ? 'warn' : 'info'); } // a big belly pressed against the edge
  if (isFurniture() && S.mode === 'use') return furnitureChecks(out, add, push, b0);
  const sizeTxt = L(`폭 ${mmi(P.W)}mm ≈ ${(P.W / A.span).toFixed(1)}뼘 · 높이 ${mmi(P.H)}mm (키의 ${Math.round((P.H / A.H) * 100)}%)`, `Width ${mmi(P.W)} mm ≈ ${(P.W / A.span).toFixed(1)} spans · height ${mmi(P.H)} mm (${Math.round((P.H / A.H) * 100)}% of stature)`);

  if (S.place === 'back' && kind() === 'bag') { // a bag on one shoulder
    const bottom = b0.shR.y + 0.055 - bagTop();
    if (typeof bagLap === 'function' && bagLap()) { add(L('들기', 'Carrying'), L('휠체어에서는 어깨에 메면 바퀴와 팔걸이에 끼어서 무릎 위에 올려요', 'In a wheelchair a bag on the shoulder catches between the wheel and the armrest, so it rides on the lap'), 'info'); add(L('크기 감각', 'Size'), sizeTxt, 'info'); out.summary = out.checks[0].v; return out; }
    add(L('메기', 'Carrying'), L(`한쪽 어깨에 메요 · 가방 밑이 바닥에서 ${mmi(bottom)}mm`, `On one shoulder · its bottom ${mmi(bottom)} mm off the floor`), 'good');
    add(L('위치', 'Where it sits'), L(`${bottom > A.H * 0.5 ? '허리 위' : bottom > A.H * 0.4 ? '허리에서 엉덩이 사이' : '엉덩이 아래'}에 와요 · 팔은 가방 바깥으로 내려와요`, `${bottom > A.H * 0.5 ? 'Above the waist' : bottom > A.H * 0.4 ? 'Between waist and hip' : 'Below the hip'} · the arm hangs outside it`), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.place === 'back') { // a backpack worn: its length against the back, its width against the shoulders
    const backLen = shY - (b0.pelvis.y + 0.04), shW = Math.abs(b0.shL.x - b0.shR.x) + 0.06, bottom = shY - 0.035 - P.H, d = P.H - backLen;
    add(L('가방 길이', 'Bag length'), L(`${mmi(P.H)}mm · 어깨~허리 ${mmi(backLen)}mm`, `${mmi(P.H)} mm · shoulders to waist ${mmi(backLen)} mm`) + (d > 0.08 ? L(` · ${mmi(d)}mm 길어 엉덩이까지 내려와요`, `, ${mmi(d)} mm longer, it reaches the hips`) : d < -0.12 ? L(' · 짧아 등 위쪽에만 얹혀요', ', short, sits high on the back') : L(' · 등 길이에 맞아요', ', fits the back')), d > 0.12 ? 'warn' : 'good');
    add(L('가방 폭', 'Bag width'), L(`${mmi(P.W)}mm · 어깨 폭 ${mmi(shW)}mm의 ${Math.round((P.W / shW) * 100)}%`, `${mmi(P.W)} mm · ${Math.round((P.W / shW) * 100)}% of the ${mmi(shW)} mm shoulders`) + (P.W > shW ? L(' · 어깨보다 넓어요', ', wider than the shoulders') : ''), P.W > shW ? 'warn' : 'good');
    add(L('바닥 높이', 'Bottom'), L(`가방 아래끝 ${mmi(bottom)}mm`, `Bag bottom at ${mmi(bottom)} mm`), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
    return out;
  }
  if (S.place === 'head') { // worn: headphones over the ears, earbuds in them
    const w = holder.userData.wear, earLen = 0.26 * A.headH, headW = 0.68 * A.headH; // ear length and head breadth (without the ears)
    if (S.shape === 'headphone' && w) {
      const over = w.cupH >= earLen + 0.01, gap = w.have - w.need;
      add(L('이어컵', 'Ear cups'), over ? L(`높이 ${mmi(w.cupH)}mm · 귀(약 ${mmi(earLen)}mm)를 감싸요`, `${mmi(w.cupH)} mm tall · covers the ear (about ${mmi(earLen)} mm)`) : L(`높이 ${mmi(w.cupH)}mm · 귀보다 작아 귀 위에 얹혀요`, `${mmi(w.cupH)} mm tall · smaller than the ear, it sits on it`), over ? 'good' : 'info');
      const hole = w.hole, hlv = hole >= earLen + 0.004 ? 'good' : hole >= earLen - 0.008 ? 'warn' : 'bad';
      add(L('귀 구멍', 'Ear opening'), L(`쿠션 안쪽 ${mmi(hole)}mm · 귀 ${mmi(earLen)}mm`, `${mmi(hole)} mm inside the cushion · ear ${mmi(earLen)} mm`) + (hlv === 'good' ? L(' · 귀가 눌리지 않고 들어가요', ', the ear fits without pressure') : hlv === 'warn' ? L(' · 빠듯해 귀 끝이 쿠션에 닿아요', ', tight, the ear touches the cushion') : L(' · 작아서 귀가 눌려요', ', too small, the ear is pressed')), hlv);
      add(L('헤드밴드', 'Headband'), Math.abs(gap) <= 0.025 ? L(`높이 ${mmi(w.have)}mm · 이 머리에 맞아요`, `${mmi(w.have)} mm tall · fits this head`) : gap > 0 ? L(`${mmi(gap)}mm 남아 밴드를 줄여 써요`, `${mmi(gap)} mm to spare, shorten the band`) : L(`${mmi(-gap)}mm 모자라 밴드를 늘려야 해요`, `${mmi(-gap)} mm short, extend the band`), Math.abs(gap) <= 0.025 ? 'good' : gap > 0.05 ? 'warn' : gap < 0 ? 'warn' : 'info');
      add(L('머리 폭', 'Head width'), L(`머리 폭 ${mmi(headW)}mm · 헤드폰 폭 ${mmi(P.W)}mm`, `Head ${mmi(headW)} mm wide · headphones ${mmi(P.W)} mm`), 'info');
    } else if (S.shape === 'glasses' || S.shape === 'sunglasses') {
      const g = glassesSize(), sun = S.shape === 'sunglasses', pd = 0.3 * A.headH, lc = 2 * g.cx, off = Math.abs(lc - pd), faceW = 0.62 * A.headH;
      if (sun) add(L('렌즈 중심', 'Lens centres'), L(`렌즈 중심 사이 ${mmi(lc)}mm · 눈동자 사이 약 ${mmi(pd)}mm${off <= 0.006 ? ' · 잘 맞아요' : ' · 도수 없는 렌즈라 괜찮아요'}`, `${mmi(lc)} mm apart · pupils about ${mmi(pd)} mm${off <= 0.006 ? ', lined up' : ', fine for plain lenses'}`), off <= 0.006 ? 'good' : 'info');
      else add(L('렌즈 중심', 'Lens centres'), L(`렌즈 중심 사이 ${mmi(lc)}mm · 눈동자 사이 약 ${mmi(pd)}mm${off <= 0.004 ? ' · 잘 맞아요' : ` · ${mmi(off)}mm 어긋나요`}`, `${mmi(lc)} mm apart · pupils about ${mmi(pd)} mm${off <= 0.004 ? ', lined up' : `, ${mmi(off)} mm off`}`), off <= 0.004 ? 'good' : off <= 0.008 ? 'warn' : 'bad');
      const dw = g.W - faceW, lo = -0.012, hi = sun ? 0.02 : 0.012, okW = dw >= lo && dw <= hi;
      add(L('테 폭', 'Frame width'), L(`${sun ? '선글라스' : '안경'} 폭 ${mmi(g.W)}mm · 얼굴 폭 약 ${mmi(faceW)}mm${okW ? ' · 알맞아요' : dw > 0 ? ' · 얼굴보다 넓어요' : ' · 관자놀이를 눌러요'}`, `${mmi(g.W)} mm wide · face about ${mmi(faceW)} mm${okW ? ', a good fit' : dw > 0 ? ', wider than the face' : ', presses the temples'}`), okW ? 'good' : 'warn');
      const tp = holder.userData.wear && holder.userData.wear.temple;
      if (tp) { const tail = tp.L - tp.bend; add(L('안경다리', 'Temples'), tail < 0.008 ? L(`다리 ${mmi(tp.L)}mm · 귀까지 ${mmi(tp.bend + 0.008 - tp.L)}mm 모자라 걸리지 않아요`, `${mmi(tp.L)} mm · ${mmi(tp.bend + 0.008 - tp.L)} mm short of the ears, they will not hold`) : tail > 0.055 ? L(`다리 ${mmi(tp.L)}mm · 귀 뒤로 ${mmi(tail)}mm 남아 길어요`, `${mmi(tp.L)} mm · ${mmi(tail)} mm past the ears, too long`) : L(`다리 ${mmi(tp.L)}mm · 귀 뒤로 ${mmi(tail)}mm 감겨 잘 걸려요`, `${mmi(tp.L)} mm · ${mmi(tail)} mm round behind the ears, holds well`), tail < 0.008 ? 'bad' : tail > 0.055 ? 'warn' : 'good'); }
      add(L('코에 얹힘', 'On the nose'), g.F.metal ? L('코 받침 두 개가 콧등 양옆에 얹혀요', 'Two nose pads sit on the sides of the nose') : L('브리지가 콧등에 바로 얹혀요', 'The bridge rests right on the nose'), 'info');
      add(L('렌즈', 'Lenses'), L(`${mmi(g.lw)} × ${mmi(g.lh)}mm · 두께 2mm${sun ? (dv('lens') === 'black' ? ' · 블랙' : ' · 미러') : ''}`, `${mmi(g.lw)} × ${mmi(g.lh)} mm · 2 mm thick${sun ? (dv('lens') === 'black' ? ' · black' : ' · mirror') : ''}`), 'info');
    } else if (S.shape === 'cap') {
      const cs = holder.userData.capSize || {}, circ = ({ child: 2.68, teen: 2.55 }[PERSONAS[S.persona].kind] || 2.5) * A.headH, crown = { deep: L('딥', 'deep'), mid: L('미디엄', 'medium'), low: L('로우', 'low') }[dv('crown') || 'mid'], bend = { curve: L('많이 휜', 'well curved'), slight: L('약간 휜', 'slightly curved'), flat: L('평평한', 'flat') }[dv('brim') || 'slight'], back = dv('back') || 'strap';
      add(L('머리에 맞춤', 'Fit'), L(`머리둘레 약 ${mmi(circ)}mm에 맞춰 써요${back === 'closed' ? '' : ' · 뒤에서 둘레를 조절해요'}`, `Made to a head about ${mmi(circ)} mm round${back === 'closed' ? '' : ' · adjusted at the back'}`), 'good');
      add(L('챙', 'Brim'), L(`${bend} 챙 ${cs.brim || 70}mm · 눈 위로 그늘이 져요`, `${bend} brim, ${cs.brim || 70} mm · shades the eyes`), 'info');
      add(L('크라운', 'Crown'), L(`${crown} · 높이 ${cs.h || mmi(P.H)}mm`, `${crown} · ${cs.h || mmi(P.H)} mm tall`), 'info');
    } else if (S.shape === 'helmet') {
      const hb = 0.8 * A.headH, hl = 0.991 * A.headH, gx = (P.W - hb) / 2, gz = (P.D - hl) / 2, g = Math.min(gx, gz), lv = g >= 0.008 && g <= 0.04 ? 'good' : 'warn';
      add(L('머리와 간격', 'Room round the head'), L(`옆 ${mmi(gx)}mm · 앞뒤 ${mmi(gz)}mm${g < 0.008 ? ' · 꽉 껴요' : g > 0.04 ? ' · 헐거워요' : ' · 패드가 들어갈 만큼'}`, `sides ${mmi(gx)} mm · front/back ${mmi(gz)} mm${g < 0.008 ? ', tight' : g > 0.04 ? ', loose' : ', room for the pads'}`), lv);
      add(L('머리 크기', 'Head'), L(`머리 폭 약 ${mmi(hb)}mm · 길이 약 ${mmi(hl)}mm`, `Head about ${mmi(hb)} × ${mmi(hl)} mm`), 'info');
    } else if (S.source === 'box' && S.look === 'cross') { const sl = A.H * 0.52; add(L('착용', 'Worn'), L(`오른쪽 어깨에서 왼쪽 골반 앞으로 대각선 · 본체 ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}mm · 끈 길이 약 ${mmi(sl)}mm`, `Across the body, right shoulder to the front of the left hip · ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)} mm · strap about ${mmi(sl)} mm`), 'info');
    } else if (S.source === 'box' && S.look === 'vr') { const hb = 0.8 * A.headH, d = P.W - hb, lv = d > 0.06 ? 'warn' : 'good';
      add(L('착용', 'Worn'), L(`눈 앞을 덮고 머리 끈으로 고정 · 본체 ${mmi(P.W)}×${mmi(P.H)}mm, 앞으로 ${mmi(P.D)}mm 튀어나와요`, `Over the eyes, held by the head straps · visor ${mmi(P.W)}×${mmi(P.H)} mm, standing ${mmi(P.D)} mm proud of the face`), 'info');
      add(L('머리 폭 대비', 'Against the head'), L(`머리 폭 약 ${mmi(hb)}mm보다 ${d >= 0 ? `${mmi(d)}mm 넓어요` : `${mmi(-d)}mm 좁아요`}${lv === 'warn' ? ' · 얼굴에 비해 커 보여요' : ''}`, `${d >= 0 ? `${mmi(d)} mm wider` : `${mmi(-d)} mm narrower`} than the head (about ${mmi(hb)} mm)${lv === 'warn' ? ' · large for this face' : ''}`), lv);
    } else if (S.source === 'box' && S.look === 'cast') castInfo(A, add);
    else if (S.source === 'box' && S.look === 'pinmic') add(L('착용', 'Worn'), S.style === 'clip' ? L(`가슴 위쪽(쇄골 아래)에 클립으로 달아요 · 송신기 ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}mm`, `Clipped high on the chest, under the collarbones · transmitter ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)} mm`) : L(`마이크는 옷깃에, 송신기는 허리 뒤 벨트에 · 선은 몸을 따라 돌아가요 · 송신기 ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}mm`, `The mic on the collar, the pack on the belt at the back · the cable runs round the body · pack ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)} mm`), 'info');
    else add(L('착용', 'Worn'), L(`귀에 꽂아요 · 본체 ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)}mm · 귀 길이(약 ${mmi(earLen)}mm)의 ${Math.round((P.H / earLen) * 100)}%`, `In the ear · ${mmi(P.W)}×${mmi(P.D)}×${mmi(P.H)} mm · ${Math.round((P.H / earLen) * 100)}% of the ear's length (about ${mmi(earLen)} mm)`), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.place === 'hand' && S.source === 'box' && S.look === 'swimring') { // a swim ring: worn round the body if its hole takes the chest, else carried at the side
    const D3 = dims(), hole = D3.W - 2 * D3.D, body = Math.max(A.chestW, A.hipW), fit = handKind() === 'tube', lv = fit ? (hole - body >= 0.06 ? 'good' : 'warn') : 'bad';
    add(L('착용', 'Wearing'), fit ? L(`몸을 넣고 양손으로 밑을 받쳐 들어요 · 안쪽 지름 ${mmi(hole)}mm, 몸통 폭 ${mmi(body)}mm`, `Worn round the body, held up from underneath in both hands · hole ${mmi(hole)} mm across, body ${mmi(body)} mm wide`) : L(`안쪽 지름 ${mmi(hole)}mm가 몸통 폭 ${mmi(body)}mm보다 좁아 몸이 들어가지 않아요 · 앞에 들고 있어요`, `The hole, ${mmi(hole)} mm across, is narrower than the body (${mmi(body)} mm): it does not go on, so it is held in front`), lv);
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.place === 'hand' && handKind() === 'hang') { // a bag hanging from the hand by its handles
    const hand = b0.wrR ? b0.wrR.y - 0.6 * A.hd.palmLen : A.H * 0.43, bottom = hand - bagTop(), lv = bottom >= 0.15 ? 'good' : bottom >= 0.05 ? 'warn' : 'bad';
    add(L('들기', 'Carrying'), L(`손잡이를 손에 걸어 들어요 · 바닥에서 가방 밑까지 ${mmi(bottom)}mm${bottom < 0.05 ? ' · 바닥에 끌려요' : bottom < 0.15 ? ' · 걸을 때 다리에 닿아요' : ''}`, `By its handles · ${mmi(bottom)} mm clear of the floor${bottom < 0.05 ? ', it drags' : bottom < 0.15 ? ', it knocks the legs' : ''}`), lv);
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.place === 'hand') {
    if (S.shape === 'ring') return ringChecks(out, add, push);
    if (S.source === 'box' && S.look === 'cast') { castInfo(A, add); add(L('크기 감각', 'Size'), sizeTxt, 'info'); out.summary = out.checks[0].v; return out; }
    if (S.look === 'paper') { // a sheet is pinched at its edge, so there's no grip to fit; compare it with the hand instead
      add(L('들기', 'Holding'), sheetHold() ? L('양손으로 양옆을 잡아요 · 엄지는 앞, 손가락은 뒤 · 눈 앞 400mm쯤에 눕혀 봐요', 'Both hands at the sides · thumbs in front, fingers behind · tilted toward the eyes about 400 mm away') : (cardLike() ? L('오른쪽 끝을 엄지(앞)와 검지(뒤) 사이에 끼워 눈앞에 들어요', 'Pinched at its right end, thumb in front and index finger behind, held up before the eyes') : L('가장자리를 엄지와 손가락 사이에 끼워 들어요', 'Pinched at the edge between thumb and fingers')), 'info');
      const lg = Math.max(P.W, P.H), sh = Math.min(P.W, P.H); // a business card lies wide, a sheet stands tall
      add(L('손과 비교', 'Against the hand'), L(`긴 변 ${mmi(lg)}mm = 손 길이 ${(lg / A.hand).toFixed(1)}개 · 짧은 변 ${mmi(sh)}mm = ${(sh / A.span).toFixed(1)}뼘`, `Long side ${mmi(lg)} mm = ${(lg / A.hand).toFixed(1)} hand lengths · short side ${mmi(sh)} mm = ${(sh / A.span).toFixed(1)} spans`), 'info');
      add(L('크기 감각', 'Size'), L(`${mmi(P.W)} × ${mmi(P.H)}mm · 목업 판지·스케치 크기 기준으로 쓰세요`, `${mmi(P.W)} × ${mmi(P.H)} mm · use it as a reference for paper mockups and sketches`), 'info');
      out.summary = out.checks[1].v;
      return out;
    }
    if (handKind() === 'clutch') { // a pouch carried at the side
      if (A.seated && !A.lounge) add(L('들기', 'Carry'), L(`무릎 위에 올리고 한 손으로 잡아요 · 길이 ${mmi(P.W)}mm`, `On the lap under one hand · ${mmi(P.W)} mm long`), 'good'); else add(L('들기', 'Carry'), L(`옆구리에 끼고 한 손으로 들어요 · 길이 ${mmi(P.W)}mm = 손 길이 ${(P.W / A.hand).toFixed(1)}개`, `Carried at the side under one hand · ${mmi(P.W)} mm long = ${(P.W / A.hand).toFixed(1)} hand lengths`), 'good');
      add(L('두께', 'Thickness'), L(`${mmi(P.D)}mm · ${P.D > 0.08 ? '두꺼워 팔이 벌어져요' : '팔에 붙여 들기 좋아요'}`, `${mmi(P.D)} mm · ${P.D > 0.08 ? 'thick, the arm sticks out' : 'slim enough to hold close'}`), P.D > 0.08 ? 'warn' : 'good');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      out.summary = out.checks[0].v;
      for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level;
      return out;
    }
    if ((sheetHold() || boxHold()) && !(S.source === 'box' && S.look === 'racket')) { // too big for one hand: both hands (a racket: flat, but held by its handle)
      const sheet = sheetHold(), shW = 2 * A.shoulderHalf, wide = P.W > shW + 0.25;
      add(L('양손 들기', 'Two hands'), sheet ? L(`양손으로 가장자리를 잡고 눈 앞 400mm쯤에 기울여 봐요`, 'Held at both edges, tilted toward the eyes about 400 mm away') : S.look === 'parcel' ? L(`폭 ${mmi(P.W)}mm · 양손으로 바닥을 받쳐 몸 앞에 들어요`, `${mmi(P.W)} mm wide · carried in front, both hands under it`) : L(`폭 ${mmi(P.W)}mm · 양손으로 옆면을 받쳐 들어요`, `${mmi(P.W)} mm wide · carried with both hands on its sides`), 'info');
      if (!sheet) add(L('품 넓이', 'Arm span'), wide ? L(`어깨너비 ${mmi(shW)}mm보다 ${mmi(P.W - shW)}mm 넓어 팔을 벌려야 해요`, `${mmi(P.W - shW)} mm wider than the shoulders (${mmi(shW)} mm), arms spread wide`) : L(`어깨너비 ${mmi(shW)}mm 안쪽이라 품에 들어와요`, `Within the shoulder width (${mmi(shW)} mm), easy to hug`), wide ? 'warn' : 'good');
      add(L('손과 비교', 'Against the hand'), L(`긴 변 ${mmi(Math.max(P.W, P.H))}mm = 손 길이 ${(Math.max(P.W, P.H) / A.hand).toFixed(1)}개`, `Long side ${mmi(Math.max(P.W, P.H))} mm = ${(Math.max(P.W, P.H) / A.hand).toFixed(1)} hand lengths`), 'info');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      out.summary = out.checks[0].v;
      return out;
    }
    const kind = handKind(), done = () => { for (const c of out.checks) if (RANK[c.level] > RANK[out.verdict]) out.verdict = c.level; out.summary = out.checks[0].v; return out; };
    if (kind === 'face') { // a phone or tablet held up in one hand
      if (S.source === 'box' && S.look === 'cushion' && S.style === 'shadow') { // a big eyeshadow palette: held up open in one hand like a book or a card, the other hand takes the shade
        add(L('한 손 들기', 'One hand'), L(`손바닥에 책처럼 받쳐 들고 팔레트 면을 눈 쪽으로 봐요 · 다른 손으로 발라요 · 면 ${mmi(P.W)}×${mmi(P.H)}mm`, `Held up open on one palm like a book, the shades toward the eyes · the other hand takes the color · ${mmi(P.W)}×${mmi(P.H)} mm`), P.W <= A.hand * 0.9 ? 'good' : 'warn');
        add(L('크기 감각', 'Size'), sizeTxt, 'info');
        return done();
      }
      const T = A.hd.thumb, reachT = 0.9 * (T.L[0] + T.L[1]), share = Math.min(1, reachT / P.W);
      if (isPhone(P)) {
        const g = gripCheck(P, A);
        add(L('한 손 쥐기', 'One-hand grip'), g.text, g.level);
        const face = S.screen ? L('화면', 'screen') : L('앞면', 'front');
        add(L('엄지 닿기', 'Thumb reach'), share >= 0.98 ? L(`엄지가 ${face} 반대쪽 끝까지 닿아요`, `the thumb reaches right across the ${face}`) : L(`엄지가 ${face} 폭의 ${Math.round(share * 100)}%까지 닿아요`, `the thumb reaches ${Math.round(share * 100)}% of the way across`), share >= 0.85 ? 'good' : share >= 0.65 ? 'info' : 'warn');
        if (g.sug) out.sug.push(g.sug);
      } else {
        if (!S.screen) add(L('한 손 들기', 'One hand'), L(`한쪽 옆을 잡고 눈 앞 380mm쯤에서 읽어요 · 폭 ${mmi(P.W)}mm × 높이 ${mmi(P.H)}mm`, `Held by one side about 380 mm from the eyes, read · ${mmi(P.W)} × ${mmi(P.H)} mm`), 'info'); // a printed sheet: nothing to tap
        else {
        add(L('한 손 들기', 'One hand'), L(`한쪽 옆을 잡고 눈 앞 380mm쯤에서 봐요 · 화면은 다른 손으로 써요`, `Held by one side about 380 mm from the eyes · the other hand works the screen`), 'info');
        add(L('엄지 닿기', 'Thumb reach'), L(`잡은 손 엄지는 가장자리에서 ${mmi(0.6 * reachT)}mm 안쪽까지 닿아요 · 화면 폭 ${mmi(P.W)}mm`, `The holding thumb reaches ${mmi(0.6 * reachT)} mm in from the edge · screen ${mmi(P.W)} mm wide`), 'info');
        }
      }
      add(L('손과 비교', 'Against the hand'), L(`긴 변 ${mmi(Math.max(P.W, P.H))}mm = 손 길이의 ${(Math.max(P.W, P.H) / A.hand).toFixed(1)}배`, `Long side ${mmi(Math.max(P.W, P.H))} mm = ${(Math.max(P.W, P.H) / A.hand).toFixed(1)} hand lengths`), 'info');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      return done();
    }
    if (kind === 'palm') { // a small thing on the open palm
      const foot = Math.max(P.W, P.D), pw = A.hd.palmW, fits = foot <= pw * 1.1;
      add(L('손바닥에 올리기', 'On the palm'), fits ? L(`폭 ${mmi(foot)}mm · 손바닥(폭 ${mmi(pw)}mm) 안에 들어와요`, `${mmi(foot)} mm across · fits on the palm (${mmi(pw)} mm wide)`) : L(`폭 ${mmi(foot)}mm · 손바닥(폭 ${mmi(pw)}mm)보다 커서 손가락까지 받쳐요`, `${mmi(foot)} mm across · wider than the palm (${mmi(pw)} mm), the fingers help hold it`), fits ? 'good' : 'info');
      add(L('손과 비교', 'Against the hand'), L(`높이 ${mmi(P.H)}mm = 손 길이의 ${Math.round((P.H / A.hand) * 100)}%`, `Height ${mmi(P.H)} mm = ${Math.round((P.H / A.hand) * 100)}% of the hand`), 'info');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      return done();
    }
    if (kind === 'handle') { // a mug or latte cup by its handle
      cupChecks(add);
      add(L('몸통', 'Body'), L(`지름 ${mmi(P.W)}mm · 손잡이로 들고, 뜨거울 땐 몸통을 감싸지 않아요`, `${mmi(P.W)} mm across · held by the handle, the body stays clear of the hand`), 'info');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      return done();
    }
    if (kind === 'hug') { const sw = 2 * A.shoulderHalf, lg = P.W > 1.5 * P.H, ac = lg ? P.H : P.W, pc = Math.round((ac / sw) * 100); // a cushion hugged: no one-hand grip to judge, how it sits in the arms instead
      add(L('안기', 'Hug'), L(`${lg ? `길게 세워 가슴에 안아요 · 길이 ${mmi(P.W)}mm, 폭 ${mmi(ac)}mm` : `양팔로 아래쪽을 감싸 안아요 · 폭 ${mmi(ac)}mm`} = 어깨 너비의 ${pc}%${pc > 130 ? ' · 팔이 앞에서 다 못 감싸요' : ''}`, `${lg ? `stood up in the arms · ${mmi(P.W)} mm long, ${mmi(ac)} mm across` : `both arms round its lower half · ${mmi(ac)} mm wide`} = ${pc}% of the shoulders${pc > 130 ? ' · too wide for the arms to close round' : ''}`), pc > 130 ? 'warn' : 'ok');
      add(L('크기 감각', 'Size'), sizeTxt, 'info');
      return done();
    }
    const g = gripCheck(P, A);
    add(L('한 손 쥐기', 'One-hand grip'), g.text, g.level);
    if (S.shape === 'cup' && S.source === 'box') cupChecks(add);
    add(L('손과 비교', 'Against the hand'), L(`제품 길이 ${mmi(P.H)}mm = 손 길이의 ${Math.round((P.H / A.hand) * 100)}%`, `Length ${mmi(P.H)} mm = ${Math.round((P.H / A.hand) * 100)}% of the hand`), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    if (g.sug) out.sug.push(g.sug);
    out.summary = g.text;
    return out;
  }
  if (deskItem()) return deskItemChecks(out, add, P);
  if (S.mode === 'use' && hasControls() && !carried() && !isFurniture() && !lookAtIt() && !(S.source === 'box' && S.look === 'door') && !lyingFlat()) { // acting, the head bows toward the control (not at a door: you open one looking ahead)
    human.updateMatrixWorld(true);
    const tl = human.worldToLocal(controlWorld()), dz = Math.max(0.05, tl.z - b0.eye.z), dy = eyeY - tl.y;
    S.nod = S.source === 'box' && ['ivpole', 'barre'].includes(S.look) ? 0 /* walking with it, or at the barre: the eyes ahead */ : clamp(Math.atan2(dy, dz) - deg(22), 0, deg(40));
  }
  if (S.mode === 'use' && typeof ladderStand === 'function' && ladderStand() && S.look !== 'kick' && S.look !== 'treadmill') { // stood on it: looking ahead, not down at the feet; no distance or reach to it
    S.nod = 0; const st = ladderStand().y; human.updateMatrixWorld(true); const ey = human.localToWorld(b0.eye.clone()).y;
    add(L('서는 높이', 'Standing height'), L(`발판 ${mmi(st)}mm · 눈높이 ${mmi(ey)}mm`, `Tread ${mmi(st)} mm · eyes at ${mmi(ey)} mm`), 'info');
    if (S.look === 'ladder' || S.look === 'crate') { const up = st + shY + A.reach * 0.95; add(L('손 닿는 높이', 'Reach up'), L(`팔을 위로 뻗어 바닥에서 ${mmi(up)}mm까지 · 서서보다 ${mmi(st)}mm 더`, `Arm up, ${mmi(up)} mm off the floor · ${mmi(st)} mm more than from the floor`), 'info'); }
    if (S.look === 'stairs' && typeof stairLay === 'function') { // the flight itself: riser, going, width, pitch, rail; against Korean building rules (risers ≤ 180 mm, goings ≥ 260 mm, rails ≥ 850 mm) and the 2R + G rule of thumb
      const k = S.scale, Ly = stairLay(S.d / 1000, S.h / 1000), R = Ly.rise * k * 1000, G = (Ly.run + 0.02) * k * 1000, Wm = (S.w / 1000 - 0.04) * k * 1000, ang = Math.atan2(Ly.rise, Ly.run) * 180 / Math.PI, stride = 2 * R + Ly.run * k * 1000, rail = 900 * k;
      add(L('단 높이 (챌면)', 'Riser'), L(`${Math.round(R)}mm · ${R <= 180 ? '기준(180mm 이하) 안이에요' : '180mm를 넘어 오르기 힘들어요'}`, `${Math.round(R)} mm · ${R <= 180 ? 'within the 180 mm limit' : 'over 180 mm, a hard climb'}`), R <= 180 ? 'good' : 'warn');
      add(L('디딤판 깊이', 'Going'), L(`${Math.round(G)}mm (코 20mm 포함) · ${G >= 260 ? '발이 다 올라가요 (260mm 이상)' : '260mm보다 얕아 발끝만 걸쳐요'}`, `${Math.round(G)} mm with the 20 mm nosing · ${G >= 260 ? 'the whole foot fits (260 mm or more)' : 'under 260 mm, only the toes fit'}`), G >= 260 ? 'good' : 'warn');
      add(L('보폭 (2×단높이+디딤)', 'Stride (2R + G)'), L(`${Math.round(stride)}${uSp()}mm · ${stride >= 600 && stride <= 650 ? '걷기 편한 범위(600~650)' : stride < 600 ? '종종걸음이 돼요' : '보폭이 커서 벅차요'}`, `${Math.round(stride)} mm · ${stride >= 600 && stride <= 650 ? 'the comfortable 600–650 range' : stride < 600 ? 'short, mincing steps' : 'long, tiring steps'}`), stride >= 590 && stride <= 660 ? 'good' : 'warn');
      add(L('경사', 'Pitch'), L(`${ang.toFixed(1)}° · ${ang <= 35 ? '보통 계단 경사' : '가팔라요 (35° 넘음)'}`, `${ang.toFixed(1)}° · ${ang <= 35 ? 'an ordinary stair' : 'steep, over 35°'}`), ang <= 35 ? 'good' : 'warn');
      add(L('계단 폭', 'Width'), L(`${Math.round(Wm)}mm · ${Wm >= 1200 ? '두 사람이 비켜 가요 (공용 계단 1200mm 이상)' : Wm >= 750 ? '한 사람 폭 · 집 안 계단(750mm 이상)' : '750mm보다 좁아요'}`, `${Math.round(Wm)} mm · ${Wm >= 1200 ? 'two can pass (public stairs, 1200 mm or more)' : Wm >= 750 ? 'one at a time · a stair in a home (750 mm or more)' : 'under 750 mm, narrow'}`), Wm >= 750 ? 'good' : 'warn');
      add(L('단 수·높이', 'Steps, rise'), L(`${Ly.n}단 · 전체 ${mmi(S.h / 1000 * k)}mm · 참 깊이 ${mmi(Ly.land * k)}mm`, `${Ly.n} steps · ${mmi(S.h / 1000 * k)} mm in all · landing ${mmi(Ly.land * k)} mm deep`), 'info');
      add(L('난간 높이', 'Handrail'), L(`디딤판 코에서 ${Math.round(rail)}mm · ${rail >= 850 ? '기준(850mm 이상) 안이에요' : '850mm보다 낮아요'} · 이 사람 팔꿈치 ${mmi(elY)}mm`, `${Math.round(rail)} mm over the nosings · ${rail >= 850 ? 'meets the 850 mm minimum' : 'under 850 mm'} · this person's elbow ${mmi(elY)} mm`), rail >= 850 ? 'good' : 'warn');
    }
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.mode === 'use' && lookAtIt()) { // standing at the plinth, looking down at what lies on it
    human.updateMatrixWorld(true);
    const b = mainBox(), c = b.getCenter(new V3()); if (S.place !== 'wall') c.y = b.max.y; if (S.source === 'box' && SHELF_LOOKS.includes(S.look)) c.copy(shelfTop()); // on a wall: its middle; a rack or a stand: the rail or shelf the hand goes to
    if (grabbable() && S.look === 'cushion') add(L('사용', 'Use'), L('동작 보기를 누르면 뚜껑을 열고 손끝으로 퍼프를 톡톡 찍어요', 'Play opens the lid and dabs the puff with two fingertips'), 'info');
    else if (S.source === 'box' && SHELF_LOOKS.includes(S.look)) { const sp = shelfTop(), dsp = restSit(); add(L('사용', 'Use'), dsp ? L(`서서 진열을 봐요 · 손 닿는 선반 ${mmi(sp.y)}mm`, `Stood looking at what is on show · the shelf in reach ${mmi(sp.y)} mm`) : S.look === 'patio' ? L(`앉아서 테이블(${mmi(sp.y)}mm)에 손을 얹어요`, `Sat with a hand on the table (${mmi(sp.y)} mm)`) : L(`동작 보기를 누르면 ${mmi(sp.y)}mm 높이 ${S.look === 'rack' ? '봉이나 선반' : '선반'}에 손을 뻗어요`, `Play reaches for the ${S.look === 'rack' ? 'rail or shelf' : 'shelf'} at ${mmi(sp.y)} mm`), 'info'); } // a rack, a stand, a patio table: the rail or shelf the hand goes to, not a palm on the very top
    else if (grabbable()) { const w = S.look === 'pencase' ? Math.min(P.D, P.H) : Math.min(P.W, P.D), fist = !laidFlat() && P.H >= 0.025 && w <= GRAB_MAX; add(L('쥐기', 'Grasp'), fist ? L(`동작 보기를 누르면 한 손으로 쥐어요 · 쥐는 폭 ${mmi(w)}mm`, `Play takes it in one hand · ${mmi(w)} mm across`) : laidFlat() || P.H < 0.025 ? L('얇아서 쥐기보다 손바닥을 얹어요 · 동작 보기에서 보여요', 'Too thin to grip · Play rests a palm on it') : L(`한 손에 쥐기엔 커요(${mmi(w)}mm) · 동작 보기를 누르면 손바닥을 위에 얹어요`, `Too big for one hand (${mmi(w)} mm) · Play rests a palm on top`), fist ? 'good' : 'info'); }
    if (stacked() && S.row.length > 1) add(L('쌓기', 'Stacked'), L(`${S.row.length}개 · 쌓은 높이 ${mmi((stackY().total / 1000) * S.scale)}${uSp()}mm`, `${S.row.length} stacked · ${mmi((stackY().total / 1000) * S.scale)} mm tall`), 'info');
    else if (rowProp() && rowUnits() && S.row.length > 1) add(L('여러 개', 'Side by side'), L(`${S.row.length}개 · 전체 폭 ${mmi((rowSpan().total / 1000) * S.scale)}mm · 사람은 메인 A를 봐요`, `${S.row.length} of them · ${mmi((rowSpan().total / 1000) * S.scale)} mm overall · the person looks at A, the main one`), 'info');
    if (S.source === 'box' && S.look === 'tshirt') teeChecks(A, add, push);
    if (S.source === 'box' && S.look === 'bed') bedChecks(A, add, push);
    if (typeof sunLie === 'function' && (sunLie() || tentIn('lie'))) lieChecks(A, add);
    if (S.source === 'box' && S.look === 'plane' && planeSit()) planeChecks(A, add);
    if (S.source === 'box' && S.look === 'fmirror') { human.updateMatrixWorld(true); c.y = human.localToWorld(b0.eye.clone()).y; fmirChecks(A, b0, add, push); } // a mirror: the eyes meet their own, level
    const tl = human.worldToLocal(c.clone()), dz = Math.max(0.05, tl.z - b0.eye.z), dy = eyeY - tl.y, dist = Math.hypot(dz, dy), ang = Math.atan2(dy, dz) * 180 / Math.PI;
    S.nod = lyingFlat() || (typeof matIn === 'function' && matIn()) || (typeof salonSit === 'function' && salonSit()) || (S.A && S.A.chair === 'product') || (S.source === 'box' && S.look === 'ivpole') ? 0 : clamp(deg(ang) - deg(22), 0, deg(40)); // the eyes drop about 22°, the neck bows for the rest (lying in bed: the head stays on the pillow; sat on a mat, or in the chair that is the product: the head up, looking ahead, not down at it)
    if (S.source === 'box' && holder.userData.inst) S.nod = S.look === 'violin' || S.look === 'flute' || S.look === 'trumpet' || S.look === 'sax' ? 0 : Math.min(S.nod, deg(14)); // a player glances down at the strings, the head stays up
    if (S.source === 'box' && S.look === 'hstick' && !S.A.seated) S.nod = -deg(26); // a hockey player keeps the head up, eyes on the play, the body hinged over the stick
    out.target = c; out.targetLocal = tl;
    if (grabbable()) { const pc = S.look === 'pencase', fist = pc || (!laidFlat() && P.H >= 0.025 && Math.min(P.W, P.D) <= GRAB_MAX && S.look !== 'pump'), tg = fist ? tl : human.worldToLocal(shelfTop()), rch = (f) => basePose(A, p, f).shR.distanceTo(tg) / A.reach; let f = 0, bf = 0; const lr = pc ? 0.84 : !A.seated && !p.seated && tg.y > 0.7 ? 0.95 : 0.74 /* standing, at waist height or up: stood straight with the arm out to it, not bowed over it */, fMax = S.source === 'box' && SHELF_LOOKS.includes(S.look) && tg.y > basePose(A, p, 0).shR.y - 0.15 ? 12 : 34; /* a rail or shelf up near the shoulder: reached standing up straight, not leaning into the clothes */ while (f < fMax && rch(f) > lr) { if (rch(f) < rch(bf)) bf = f; f += 2; } out.flex = rch(f) > lr && rch(bf) <= rch(f) ? bf : f; if (!A.seated && !p.seated && rch(out.flex) > 1.05) out.flex = 0; /* well out of reach: stood up straight, not bowed at the air */ } // (out of reach however far it leans, as something high up: the lean that brings it nearest, which for a high rail is none) // taking hold of it: lean in just enough that the elbow bends, the forearm doing the reaching (a pencil case near the edge: hardly a lean, the other arm left hanging)
    const alv = ang > 60 || ang < -30 ? 'warn' : 'good', onMat = typeof matIn === 'function' && matIn();
    if (onMat) add(L('자세', 'Posture'), L('매트 가운데에 양반다리로 앉아요', 'Sitting cross-legged in the middle of the mat'), 'info');
    else add(L('시선', 'Gaze'), Math.abs(ang) < 8 ? L(`눈에서 ${mmi(dist)}mm · 눈높이에서 봐요`, `${mmi(dist)} mm from the eyes · at eye level`) : ang >= 0 ? L(`눈에서 ${mmi(dist)}mm · 아래로 ${Math.round(ang)}°${ang > 60 ? ' · 목을 많이 숙여요' : ' · 편하게 내려다봐요'}`, `${mmi(dist)} mm from the eyes · ${Math.round(ang)}° down${ang > 60 ? ', the neck bows a lot' : ', an easy look down'}`) : L(`눈에서 ${mmi(dist)}mm · 위로 ${Math.round(-ang)}°${ang < -30 ? ' · 고개를 들어야 해요' : ' · 편하게 올려다봐요'}`, `${mmi(dist)} mm from the eyes · ${Math.round(-ang)}° up${ang < -30 ? ', the head tips back' : ', an easy look up'}`), alv);
    const top = sy + P.H;
    add(L('윗면 높이', 'Top height'), L(`${mmi(top)}mm · 눈높이(${mmi(eyeY)}mm)보다 ${Math.abs(mmi(eyeY - top))}mm ${top > eyeY ? '높아요' : '낮아요'}`, `${mmi(top)} mm · ${Math.abs(mmi(eyeY - top))} mm ${top > eyeY ? 'above' : 'below'} eye level (${mmi(eyeY)} mm)`), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.mode === 'compare') {
    const top = sy + (stacked() ? (stackY().total / 1000) * S.scale : P.H), gap = top - eyeY, pre = A.seated ? L('앉은 ', 'seated ') : '';
    add(L('윗면 높이', 'Top height'), L(`${mmi(top)}mm · ${pre}눈높이(${mmi(eyeY)}mm)보다 ${Math.abs(mmi(gap))}mm ${gap > 0 ? '높아요' : '낮아요'}`, `${mmi(top)} mm · ${Math.abs(mmi(gap))} mm ${gap > 0 ? 'above' : 'below'} ${pre}eye level (${mmi(eyeY)} mm)`), gap > 0 ? 'warn' : 'good');
    if (atDesk()) add(L('모니터와 비교', 'Vs. monitor'), monitorTxt(P), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = atDesk() ? L(`책상 위 · 윗면 ${mmi(top)}mm, 앉은 눈높이 ${mmi(eyeY)}mm`, `On the desk · top ${mmi(top)} mm, seated eyes ${mmi(eyeY)} mm`) : L(`나란히 비교 · 윗면 ${mmi(top)}mm, 눈높이 ${mmi(eyeY)}mm`, `Side by side · top ${mmi(top)} mm, eyes ${mmi(eyeY)} mm`);
    return out;
  }

  if (lookCtrl()) { // a display that is only looked at: where the eyes go, no hand
    const tw = controlWorld(), tl = human.worldToLocal(tw.clone()), dz = Math.max(0.05, tl.z - b0.eye.z), dy = tl.y - eyeY, dist = Math.hypot(dz, dy), ang = (Math.atan2(dy, dz) * 180) / Math.PI;
    out.target = tw; out.targetLocal = tl; out.flex = 0;
    S.nod = ang > 0 ? -clamp(deg(ang) - deg(6), 0, deg(16)) : clamp(deg(-ang) - deg(22), 0, deg(40)); // the head lifts a little to a display above the eyes
    add(L('시선', 'Gaze'), ang >= 0 ? L(`표시부 ${mmi(tw.y)}mm · 눈에서 ${mmi(dist)}mm · 위로 ${Math.round(ang)}°${ang > 30 ? ' · 고개를 많이 들어요' : ' · 편하게 올려다봐요'}`, `Display ${mmi(tw.y)} mm · ${mmi(dist)} mm from the eyes · ${Math.round(ang)}° up${ang > 30 ? ', the head tips back' : ', an easy look up'}`) : L(`표시부 ${mmi(tw.y)}mm · 눈에서 ${mmi(dist)}mm · 아래로 ${Math.round(-ang)}°`, `Display ${mmi(tw.y)} mm · ${mmi(dist)} mm from the eyes · ${Math.round(-ang)}° down`), ang > 30 || ang < -45 ? 'warn' : 'good');
    add(L('조작', 'Use'), L('손대지 않고 표시부를 보기만 해요 · 켜고 끄는 건 리모컨으로', 'Looked at, not touched · switched on and off from the remote'), 'info');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v;
    return out;
  }
  if (S.source === 'box' && binLike() && holder.userData.drop && S.plan && S.plan.ball && !carried()) { // a mouth in the face (a park bin's hood): pushed in from in front
    const tw = human.localToWorld(S.pressLocal.clone()), top = controlWorld().y;
    out.target = tw; out.targetLocal = S.pressLocal.clone(); out.flex = 0;
    const d = elY - top; add(L('투입구', 'Opening'), L(`높이 ${mmi(top)}mm · 팔꿈치보다 ${d >= 0 ? mmi(d) + 'mm 아래' : mmi(-d) + 'mm 위'} · 앞 구멍으로 밀어 넣어요`, `${mmi(top)} mm high · ${mmi(Math.abs(d))} mm ${d >= 0 ? 'below' : 'above'} the elbow · pushed in through the front`), top > 1.22 ? 'warn' : top < 0.6 ? 'warn' : 'good');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks[0].v; return out;
  }
  if (S.source === 'box' && binLike() && dv('op') === 'pedal' && S.plan && S.plan.ball && !carried()) { // a pedal bin: the foot opens it, the hand only lets the rubbish drop in from above
    const tw = human.localToWorld(S.pressLocal.clone()), top = controlWorld().y;
    out.target = tw; out.targetLocal = S.pressLocal.clone(); out.flex = 0;
    add(L('투입구', 'Opening'), L(`높이 ${mmi(top)}mm · 팔꿈치보다 ${mmi(elY - top)}mm 아래 · 허리를 굽히지 않고 위에서 떨어뜨려 넣어요`, `${mmi(top)} mm high · ${mmi(elY - top)} mm below the elbow · dropped in from above, no bending`), 'good');
    add(L('크기 감각', 'Size'), sizeTxt, 'info');
    out.summary = out.checks.find((x) => x.k === L('발 페달', 'Foot pedal'))?.v || out.checks[0].v;
    return out;
  }
  // use mode: bend forward until the hand reaches the control
  const tw = targetWorld(), tl = human.worldToLocal(tw.clone());
  out.target = tw; out.targetLocal = tl;
  const mf = p.maxFlex ?? (p.seated ? 25 : 60), cf = bodyClearFlex(A, p, mf), rs = reachSolve(A, p, tl, cf); // no deeper than the body clears the product
  if (cf < mf && !rs.ok && tl.y < shY) rs.blocked = true; // bowing into it only matters for something below the shoulder: overhead, crouching cannot help
  out.flex = rs.f;
  const ty = tl.y, careful = p.kind === 'elder' || p.seated, flexWarn = careful ? 6 : 10;
  const [reachTxt, reachLv] = reachText(rs, A, careful);
  add(L('손 닿기', 'Reach'), rs.ok ? `${reachTxt} · ${L('팔 뻗음', 'arm stretch')} ${Math.round(rs.r * 100)}%` : reachTxt, reachLv);

  const nm = typeof tgLabel === 'function' ? tgLabel() : cupInHand() ? L('출수 버튼', 'Dispense button') : S.source === 'box' && holder.userData.handle ? L('손잡이', 'Handle') : L('조작부', 'Control');
  const handNm = cupInHand() ? L('컵 든 손', 'Cup hand') : L('손', 'Hand');
  let zoneTxt, zoneLv;
  if (ty > eyeY) { zoneTxt = ty - eyeY < 0.005 ? L('눈높이와 같아요', 'at eye level') : L(`눈높이보다 ${mmi(ty - eyeY)}mm 높아요`, `${mmi(ty - eyeY)} mm above eye level`); zoneLv = S.source === 'box' && ['strap', 'busbell'].includes(S.look) && rs.ok ? (S.look === 'strap' ? 'info' : 'warn') : 'bad'; if (zoneLv !== 'bad') zoneTxt += L(' · 팔을 들어 닿아요', ', reached with the arm raised'); } // a strap is meant to be overhead: only out of reach is wrong
  else if (ty > shY + 0.015) { zoneTxt = L(`어깨보다 ${mmi(ty - shY)}mm 높아 팔을 들어야 해요`, `${mmi(ty - shY)} mm above the shoulder, the arm has to lift`); zoneLv = 'warn'; }
  else if (ty >= elY - 0.15) { zoneTxt = ty >= elY ? L('팔꿈치~어깨 사이라 편해요', 'between elbow and shoulder, comfortable') : L(`팔꿈치보다 ${mmi(elY - ty)}mm 아래 · 편한 높이예요`, `${mmi(elY - ty)} mm below the elbow, comfortable`); zoneLv = 'good'; }
  else { zoneTxt = L(`팔꿈치보다 ${mmi(elY - ty)}mm 낮아요`, `${mmi(elY - ty)} mm below the elbow`); zoneLv = rs.f > flexWarn ? 'warn' : 'info'; }
  if (typedOn()) { // typing: the keys want to be at or just below the elbow
    const d = ty - elY, lv = d > 0.08 ? 'bad' : d > 0.03 ? 'warn' : d < -0.1 ? 'warn' : 'good', pre = A.seated ? L('앉은 ', 'seated ') : '';
    add(L('키보드 높이', 'Keyboard height'), `${L('키보드', 'Keys')} ${mmi(ty)}mm · ${pre}${L('팔꿈치', 'elbow')} ${mmi(elY)}mm · ` + (d > 0.03 ? L(`${mmi(d)}mm 높아 어깨가 들려요`, `${mmi(d)} mm above it, the shoulders lift`) : d < -0.1 ? L(`${mmi(-d)}mm 낮아 손목이 꺾여요`, `${mmi(-d)} mm below it, the wrists bend`) : L('타이핑하기 편한 높이예요', 'comfortable for typing')), lv);
    zoneLv = lv;
  } else add(L('높이', 'Height'), `${handNm} ${mmi(ty)}${uSp()}mm · ${zoneTxt}`, zoneLv);
  if (p.kind === 'wheel' && S.mode === 'use' && !carried() && !typedOn()) { const y = mmi(tw.y), ok = y >= 380 && y <= 1220; // the 2010 ADA Standards, 308: unobstructed reach, 380 to 1220 mm above the floor
    add(L('조작 높이 기준', 'Control height guide'), ok ? L(`바닥에서 ${y}mm · 미국 ADA 380~1220mm 안이에요`, `${y} mm off the floor · within the US ADA reach range, 380–1220 mm`) : L(`바닥에서 ${y}mm · 미국 ADA 380~1220mm를 벗어나요`, `${y} mm off the floor · outside the US ADA reach range, 380–1220 mm`), ok ? 'good' : 'warn'); }
  if (cupInHand()) { const by = controlWorld().y, fb = frontButton(); add(L('출수 버튼', 'Dispense button'), L(`${fb ? '앞면' : '윗면'} ${mmi(by)}mm · 컵을 든 채 다른 손으로 눌러요`, `${fb ? 'On the front' : 'On top'} at ${mmi(by)} mm · pressed with the free hand`) + (by > shY + 0.015 ? L(' · 어깨보다 높아요', ', above the shoulder') : ''), by > shY + 0.015 ? 'warn' : 'good'); }

  const ctl = controlWorld(), laptop = typedOn();
  if (laptop || (S.look === 'crutch' && S.source === 'box')) { /* a laptop's screen height is checked below; a keyboard's keys face up at the hands; a crutch or a pole has no buttons to see */ } else if (S.face === 'top') {
    const gap = eyeY - (sy + P.H);
    if (gap < 0.03) add(L('시야', 'View'), gap < 0 ? L(`윗면이 눈보다 ${mmi(-gap)}mm 높아 버튼이 안 보여요`, `The top is ${mmi(-gap)} mm above the eyes, buttons out of sight`) : L('윗면이 눈높이와 같아 버튼이 안 보여요', 'The top is at eye level, buttons out of sight'), 'bad');
    else if (gap < 0.15) add(L('시야', 'View'), L(`윗면이 눈보다 ${mmi(gap)}mm 아래라 버튼이 잘 안 보여요`, `The top is only ${mmi(gap)} mm below the eyes, buttons hard to see`), 'warn');
    else add(L('시야', 'View'), L(`윗면이 눈보다 ${mmi(gap)}mm 아래 · 버튼이 보여요`, `The top is ${mmi(gap)} mm below the eyes, buttons visible`), 'good');
  } else {
    const gap = eyeY - ctl.y;
    add(L('시야', 'View'), Math.abs(gap) < 0.005 ? L(`${nm}가 눈높이와 같아요`, `${nm} at eye level`) : gap < 0 ? L(`${nm}가 눈보다 ${mmi(-gap)}mm 높아요`, `${nm} ${mmi(-gap)} mm above the eyes`) : L(`${nm}가 눈보다 ${mmi(gap)}mm 아래예요`, `${nm} ${mmi(gap)} mm below the eyes`), gap < 0 ? 'warn' : 'good');
  }
  const cur = ctrlM(), room = cur - NOZZLE - (cupOnTray() ? TRAY_TOP : 0), need = 0.105; // from the nozzle tip down to the counter or the drip tray; a regular cup is 10 cm
  if (isDispense()) add(L('컵 공간', 'Cup room'), room < need ? L(`출수구 아래 ${mmi(room)}mm · 일반 컵(약 100mm)이 빠듯해요`, `${mmi(room)} mm under the outlet · tight for a 100 mm cup`) : L(`출수구 아래 ${mmi(room)}mm · 컵이 ${cupOnTray() ? '받침에 ' : ''}들어가요`, `${mmi(room)} mm under the outlet · a cup fits${cupOnTray() ? ' on the tray' : ''}`), room < need ? 'warn' : 'good');
  if (p.seated) {
    if (atDesk()) add(L('접근', 'Access'), L('책상 아래 무릎 공간으로 가까이 앉아요', 'Knees go under the desk, so you sit close'), 'good');
    else if (S.place === 'table') add(L('접근', 'Access'), L('테이블 아래 무릎 공간으로 가까이 다가가요', 'Knees go under the table, so you get close'), 'good');
    else if (S.place === 'counter') add(L('접근', 'Access'), L('조리대 아래 무릎 공간이 없어 멀리서 팔을 뻗어요', 'No knee space under the counter, so you reach from afar'), 'warn');
    else if (ty < 0.6) add(L('접근', 'Access'), L('바닥 제품이라 몸을 숙이기 어려워요', 'On the floor, hard to lean down to'), rs.f > flexWarn ? 'warn' : 'info');
    else add(L('접근', 'Access'), L('발판과 무릎 때문에 바짝 다가가기 어려워요', 'The footrests and knees keep you from pulling right up to it'), 'info'); // a floor-standing thing with its control up high: the trouble is getting close, not bending down
  }
  if (S.shape === 'laptop' && holder.userData.laptop) { // screens on laptops sit low
    const top = sy + holder.userData.laptop.screenTop * S.scale, gap = eyeY - top;
    add(L('화면 높이', 'Screen height'), L(`화면 윗선 ${mmi(top)}mm · 눈보다 ${mmi(gap)}mm 아래`, `Top of screen ${mmi(top)} mm · ${mmi(gap)} mm below the eyes`) + (gap > 0.15 ? L(' · 고개를 숙여요, 거치대로 올리면 편해요', ', the head tips down — a stand helps') : L(' · 보기 편해요', ', comfortable')), gap > 0.15 ? 'warn' : 'good');
  }
  if (atDesk()) add(L('모니터와 비교', 'Vs. monitor'), monitorTxt(P), 'info');
  if (S.source === 'box' && S.look === 'luggage') { const d = [S.w, S.d, S.h].map((v) => Math.round(v * S.scale)).sort((x, y) => y - x), sum = d[0] + d[1] + d[2], txt = `${d[0]}×${d[1]}×${d[2]}mm · 세 변 합 ${sum}mm`, txtE = `${d[0]} × ${d[1]} × ${d[2]} mm · ${sum} mm in all`;
    const eu = d[0] <= 550 && d[1] <= 400 && d[2] <= 200, us = d[0] <= 560 && d[1] <= 360 && d[2] <= 230, cab = eu || (sum <= 1150 && d[0] <= 560 && d[1] <= 400 && d[2] <= 250); // the cabin rule most airlines print (55×40×20, 115 cm; the US 22×14×9 in), bags measured with the wheels and handles
    add(L('기내 반입', 'Cabin bag'), eu ? L(`가능 · ${txt} ≤ 550×400×200 (대한항공·아시아나·저가항공 대부분)`, `fits · ${txtE} ≤ 550 × 400 × 200 (most airlines)`) : cab ? L(`항공사마다 달라요 · ${txt} · 1150mm 이하라 대형 항공사는 대개 되지만 550×400×200 기준은 넘어요${us ? ' · 미국 항공사 560×360×230은 통과' : ''}`, `depends on the airline · ${txtE} · within 1150 mm, past 550 × 400 × 200${us ? ' · passes the US 560 × 360 × 230' : ''}`) : L(`불가 · ${txt} · 기내는 550×400×200, 합 1150mm 이하 · 위탁으로 부쳐요`, `too big · ${txtE} · the cabin takes 550 × 400 × 200, 1150 mm · check it in`), eu ? 'ok' : cab ? 'warn' : 'bad');
    add(L('위탁 수하물', 'Checked bag'), sum <= 1580 ? L(`가능 · 세 변 합 ${sum}mm ≤ 1580mm (일반석 기준, 무게 23kg 이하)`, `fits · ${sum} mm ≤ 1580 mm (economy; 23 kg max)`) : L(`초과 · 세 변 합 ${sum}mm > 1580mm · 추가 요금이 붙어요`, `oversize · ${sum} mm > 1580 mm · an excess fee`), sum <= 1580 ? 'ok' : 'bad'); }
  if (cmpOn() && S.row) { const lug = S.source === 'box' && S.look === 'luggage', bag = (u) => { const d = [u.w, u.d, u.h].map((v) => Math.round(v * S.scale)).sort((x, y) => y - x), sum = d[0] + d[1] + d[2]; return d[0] <= 550 && d[1] <= 400 && d[2] <= 200 ? L('기내', 'cabin') : sum <= 1150 && d[0] <= 560 && d[1] <= 400 && d[2] <= 250 ? L('기내(항공사별)', 'cabin (some airlines)') : sum <= 1580 ? L('위탁', 'checked') : L('초과요금', 'oversize'); }; /* each size side by side: with a suitcase, where it can fly */
    add(L('나란히 비교', 'Side by side'), S.row.map((u, i) => `${i === rowMain() ? '▶' : ''}${u.n} ${lug ? bag(u) : `${mmi((u.h / 1000) * S.scale)}${uSp()}mm`}`).join(' · ') + (lug ? '' : L(' (높이)', ' (height)')), 'info'); }
  if (S.source === 'box' && S.look === 'cardterm') { const k = cardKind(), H = (S.h / 1000) * S.scale, sy = SURF[S.place] || 0, sl = sy + (k === 'keypad' ? H * 0.21 : k === 'flat' ? H * 0.16 : 0.03 * S.scale + (H - 0.03 * S.scale) * 0.08), mm = Math.round(sl * 1000);
    add(L('카드 투입구', 'Card slot'), L(`바닥에서 ${mm}mm · ${k === 'stand' ? '화면 아래' : '앞면'}${mm <= 1220 ? ' · 휠체어 손 닿는 1220mm 이하' : ' · 1220mm보다 높아 휠체어에서 닿기 어려워요'}`, `${mm} mm off the floor · ${k === 'stand' ? 'under the screen' : 'in the front'}${mm <= 1220 ? ' · within the 1220 mm wheelchair reach' : ' · above the 1220 mm wheelchair reach'}`), mm <= 1220 ? 'ok' : 'warn');
    add(L('화면', 'Screen'), k === 'keypad' ? L('작은 화면 + 숫자 키패드 (키 약 17×10mm) · 위를 보고 눌러요', 'a small screen + keypad (keys about 17 × 10 mm) · pressed from above') : k === 'flat' ? L(`큰 터치 화면 · 30°쯤 눕혀 서서 내려다보며 눌러요 · 폭 ${Math.round(S.w * S.scale)}mm`, `a big touch screen laid back about 30° · pressed looking down · ${Math.round(S.w * S.scale)} mm wide`) : L(`큰 세로 화면 · 16° 뒤로 세워 마주 봐요 · 높이 ${Math.round(S.h * S.scale)}mm`, `a big portrait screen stood up, leant back 16° · faced · ${Math.round(S.h * S.scale)} mm tall`), 'info'); }
  if (S.source === 'box' && S.look === 'ordertab') { const sw = (S.w / 1000) * S.scale, shh = sw * 0.64, dg = Math.hypot(sw - 0.026, shh - 0.026) / 0.0254; add(L('화면', 'Screen'), L(`대각 ${dg.toFixed(1)}인치 · 뒤로 ${Math.round(+(dv('otilt') ?? 22))}° 기울어 앉은 눈을 향해요`, `${dg.toFixed(1)}" across · leaning back ${Math.round(+(dv('otilt') ?? 22))}° toward the seated eyes`), 'info'); }
  if (S.source === 'box' && S.look === 'pager') { const pw = Math.min(S.w, S.d) / 1000 * S.scale, palm = A.hd.palmW; add(L('손에 쥐기', 'In the hand'), L(`${mmi(pw)}mm · 손바닥 폭(${mmi(palm)}mm)의 ${Math.round(pw / palm * 100)}% · ${pw <= palm * 1.1 ? '한 손에 쏙 들어와요' : '손바닥보다 넓어 손끝으로 잡아요'}`, `${mmi(pw)} mm · ${Math.round(pw / palm * 100)}% of the palm (${mmi(palm)} mm) · ${pw <= palm * 1.1 ? 'fits in one hand' : 'wider than the palm, held at the fingertips'}`), 'info'); add(L('알림', 'Alert'), L('동작 보기: 진동하며 테두리 LED가 깜빡이고 번호가 켜져요', 'Play: it buzzes, the LED ring flashes and the number lights'), 'info'); }
  add(L('크기 감각', 'Size'), sizeTxt, 'info');
  const first = out.checks.find((c) => RANK[c.level] > 0);
  out.summary = first ? first.v : `${reachTxt} · ${nm} ${mmi(ctl.y)}${uSp()}mm`;

  // suggestions, worst first
  const lv = RANK[reachLv] >= RANK[zoneLv] ? reachLv : zoneLv;
  const sugLv = lv === 'good' || lv === 'info' ? 'warn' : lv;
  const goodHand = p.seated ? elY + 0.08 : elY - 0.03;
  const ctlForHand = (yh) => (cupInHand() ? yh + 0.085 : yh);
  const minCtl = cupInHand() ? 0.135 : 0.02;
  if (p.seated && S.place === 'counter') push('wc-counter', 'warn', L('조리대 아래는 무릎 공간이 없어 앉은 채로는 가까이 다가갈 수 없어요. 무릎이 들어가는 테이블(720mm)로 바꿔볼까요?', "There's no knee space under a counter. Move it to a 720 mm table so the knees fit under?"), L('테이블로', 'To table'), () => { S.place = 'table'; }, true);
  const cause = ty > shY + 0.015 ? 'high' : ty < elY - 0.15 ? 'low' : 'far';
  if (!rs.ok || rs.f > flexWarn || ty > shY + 0.015) {
    if (S.face === 'front' && cause !== 'far') {
      const want = ctlForHand(goodHand) - sy;
      const lim = clamp(want, minCtl, Math.max(minCtl, P.H - 0.02));
      if (Math.abs(lim - cur) >= 0.02) push(`ctl:${S.persona}:${S.place}:${mmi(cur)}`, sugLv, L(`${cupInHand() ? '출수구' : nm} 높이를 ${mmi(cur)}→${mmi(lim)}mm로 ${lim > cur ? '올리면' : '내리면'} ${who}에게 편한 높이예요.`, `${lim > cur ? 'Raise' : 'Lower'} the ${cupInHand() ? 'outlet' : nm.toLowerCase()} to ${mmi(lim)} mm (now ${mmi(cur)}) to suit this ${whoEn}.`), ok, () => { S.ctrl = Math.round((lim * 1000) / S.scale); });
      if (want > P.H + 0.02) {
        if (S.place === 'floor' && P.H <= 0.45 && placeOk('table')) push(`up:${S.persona}`, 'warn', L(`제품이 낮아요. 테이블(${mmi(SURF.table)}mm) 위에 두면 덜 숙여요.`, `It's low. On a ${mmi(SURF.table)} mm table you'd lean less.`), L('테이블로', 'To table'), () => { S.place = 'table'; }, true); // only things small enough to live on a table
        else if (S.place === 'table' && !p.seated && P.H <= 0.6 && placeOk('counter')) push(`up2:${S.persona}`, 'warn', L(`조리대(${mmi(SURF.counter)}mm) 위에 두면 덜 숙여요.`, `On an ${mmi(SURF.counter)} mm counter you'd lean less.`), L('조리대로', 'To counter'), () => { S.place = 'counter'; }, true);
      }
      if (want < minCtl - 0.04 && S.place !== 'floor' && !atDesk() && placeOk(S.place === 'counter' ? 'table' : 'floor')) push(`down:${S.persona}:${S.place}`, 'warn', L(`받침이 높아요. ${S.place === 'counter' ? '테이블(720mm)' : '바닥'}에 두면 어때요?`, `The stand is high. Try it on the ${S.place === 'counter' ? '720 mm table' : 'floor'}?`), L('바꾸기', 'Move'), () => { S.place = S.place === 'counter' ? 'table' : 'floor'; }, true);
    } else if (S.face === 'top' && cause !== 'low' && kind() !== 'dispenser' && clamp(goodHand - sy, 0.02, P.H - 0.02) >= 0.06) { // a dispenser keeps its cup flow; a front control a few cm off the base is no help
      const want = clamp(goodHand - sy, 0.02, P.H - 0.02);
      push(`face:${S.persona}:${S.place}`, sugLv, L(`조작부를 윗면에서 앞면 ${mmi(want)}mm 높이로 옮기면 ${who}도 쉽게 눌러요.`, `Move the controls from the top to the front at ${mmi(want)} mm and this ${whoEn} presses them easily.`), L('앞면으로', 'To front'), () => { S.face = 'front'; S.action = 'press'; S.ctrl = Math.round((want * 1000) / S.scale); });
    } else if (S.face === 'top') {
      const newH = goodHand - sy - 0.012;
      if (newH > P.H + 0.04 && newH < 2.2) push(`h:${S.persona}:${S.place}:${mmi(P.H)}`, sugLv, L(`높이를 ${mmi(P.H)}→${mmi(newH)}mm로 키우면 윗면 버튼까지 덜 숙여요.`, `Make it ${mmi(newH)} mm tall (now ${mmi(P.H)}) and the top buttons need less bending.`), ok, () => setDimEffective('h', mmi(newH)));
      if (S.place === 'floor' && P.H <= 0.45 && placeOk('table')) push(`up:${S.persona}`, 'warn', L(`테이블(${mmi(SURF.table)}mm) 위에 두면 덜 숙여요.`, `On a ${mmi(SURF.table)} mm table you'd lean less.`), L('테이블로', 'To table'), () => { S.place = 'table'; }, true);
    }
  }
  if (S.face === 'top' && eyeY - (sy + P.H) < 0.15 && !out.sug.some((s) => s.key.startsWith('face:')) && kind() !== 'dispenser' && clamp(goodHand - sy, 0.02, P.H - 0.02) >= 0.06) {
    const want = clamp(goodHand - sy, 0.02, P.H - 0.02);
    push(`vis:${S.persona}:${S.place}`, eyeY - (sy + P.H) < 0.03 ? 'bad' : 'warn', L(`윗면 버튼이 ${who} 눈높이에 가까워 잘 안 보여요. 앞면 ${mmi(want)}mm 높이로 옮겨볼까요?`, `The top buttons sit near this ${whoEn}'s eye level. Move them to the front at ${mmi(want)} mm?`), L('앞면으로', 'To front'), () => { S.face = 'front'; S.action = 'press'; S.ctrl = Math.round((want * 1000) / S.scale); });
  }
  if (isDispense() && room < need) { const to = Math.ceil(((need + NOZZLE + (cupOnTray() ? TRAY_TOP : 0) + 0.01) * 1000) / 5) * 5; push(`cup:${mmi(cur)}`, 'warn', L(`출수구 아래가 ${mmi(room)}mm예요. ${to}mm 이상으로 올리면 일반 컵이 들어가요.`, `Only ${mmi(room)} mm under the outlet. At ${to} mm or more a regular cup fits.`), ok, () => { S.ctrl = Math.round(to / S.scale); }); }
  out.sug.sort((a, b) => RANK[b.level] - RANK[a.level]);
  return out;
}

function setDimEffective(field, mm) {
  if (!Number.isFinite(mm) || mm <= 0) return;
  if (field === 'ctrl') { const max = S.source === 'model' ? S.model.h : S.h; S.ctrl = clamp(Math.round(mm / S.scale), 0, Math.round(max)); return; }
  if (S.source === 'model' && S.model) { S.scale = clamp(mm / S.model[field], 0.2, 5); return; }
  const v = clamp(Math.round(mm / S.scale), 1, 3000);
  S[field] = v;
  if (roundBase() && (field === 'w' || field === 'd')) { S.w = v; S.d = v; }
  if (field === 'h') S.ctrl = Math.min(S.ctrl, v);
  if (field === 'h' && furn() === 'bike') S.det = { ...S.det, saddle: v }; // a bicycle's height is its saddle's
  S.preset = null;
}
